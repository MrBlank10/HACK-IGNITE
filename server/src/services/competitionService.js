import crypto from 'crypto';
import {
  ensureDefaultEvent,
  getOrCreateStudentAssignment,
  sanitizeAssignmentForClient
} from './assignmentService.js';

export function ensureParticipantJoined(db, { eventId, userId }) {
  const existing = db
    .prepare('SELECT * FROM event_participants WHERE event_id = ? AND user_id = ?')
    .get(eventId, userId);

  if (existing) return existing;

  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO event_participants (id, event_id, user_id, score, total_response_time_ms, strikes, is_disqualified, status)
    VALUES (?, ?, ?, 0, 0, 0, 0, 'ANSWERING')
  `).run(id, eventId, userId);

  return db.prepare('SELECT * FROM event_participants WHERE id = ?').get(id);
}

export function getLeaderboard(db, eventId) {
  const rows = db
    .prepare(`
      SELECT
        ep.user_id AS userId,
        u.nickname,
        u.email,
        ep.score,
        ep.total_response_time_ms AS totalResponseTimeMs,
        ep.strikes,
        ep.is_disqualified AS isDisqualified,
        ep.status,
        (
          SELECT COALESCE(MAX(sqa.sequence_order), 0)
          FROM student_question_assignments sqa
          WHERE sqa.event_id = ep.event_id
            AND sqa.user_id = ep.user_id
            AND sqa.status IN ('ACTIVE', 'SUBMITTED', 'TIMEOUT', 'INVALIDATED')
        ) AS currentQuestion
      FROM event_participants ep
      JOIN users u ON u.id = ep.user_id
      WHERE ep.event_id = ? AND ep.is_disqualified = 0
      ORDER BY ep.score DESC, ep.total_response_time_ms ASC, ep.joined_at ASC
    `)
    .all(eventId);

  return rows.map((row, index) => ({
    rank: index + 1,
    userId: row.userId,
    nickname: row.nickname || row.email.split('@')[0].toUpperCase(),
    score: row.score,
    totalResponseTimeMs: row.totalResponseTimeMs,
    strikes: row.strikes,
    isDisqualified: Boolean(row.isDisqualified),
    status: row.status,
    currentQuestion: row.currentQuestion
  }));
}

export function broadcastLeaderboard(io, db, eventId) {
  if (!io) return null;
  const leaderboard = getLeaderboard(db, eventId);
  io.of('/projector').emit('projector:leaderboard_update', leaderboard);
  io.of('/admin').emit('admin:leaderboard_update', leaderboard);
  return leaderboard;
}

function persistTimeoutAttempt(db, { assignment, event, now }) {
  const durationMs = event.question_duration_ms || 10000;
  const updated = db
    .prepare(`
      UPDATE student_question_assignments
      SET status = 'TIMEOUT'
      WHERE id = ? AND status = 'ACTIVE'
    `)
    .run(assignment.id);

  if (updated.changes === 0) return false;

  db.prepare(`
    INSERT INTO attempts (
      id, assignment_id, event_id, user_id, selected_option,
      is_correct, response_time_ms, base_points, speed_bonus, total_points, submitted_at
    ) VALUES (?, ?, ?, ?, NULL, 0, ?, 0, 0, 0, ?)
  `).run(
    crypto.randomUUID(),
    assignment.id,
    assignment.event_id,
    assignment.user_id,
    durationMs,
    now
  );

  db.prepare(`
    UPDATE event_participants
    SET total_response_time_ms = total_response_time_ms + ?
    WHERE event_id = ? AND user_id = ?
  `).run(durationMs, assignment.event_id, assignment.user_id);

  return true;
}

export function startOrResumeQuestion(db, { eventId, userId, now = Date.now(), io = null }) {
  const event = eventId
    ? db.prepare('SELECT * FROM events WHERE id = ?').get(eventId)
    : ensureDefaultEvent(db);

  const participant = ensureParticipantJoined(db, { eventId: event.id, userId });
  if (participant.is_disqualified) {
    const err = new Error('Participant is disqualified');
    err.status = 403;
    throw err;
  }

  getOrCreateStudentAssignment(db, { eventId: event.id, userId });

  const durationMs = event.question_duration_ms || 10000;

  // Check if there is an already-active assignment
  const active = db
    .prepare(`
      SELECT a.*, q.theme, q.category, q.title, q.question_text, q.code_snippet
      FROM student_question_assignments a
      JOIN questions q ON q.id = a.question_id
      WHERE a.event_id = ? AND a.user_id = ? AND a.status = 'ACTIVE'
      LIMIT 1
    `)
    .get(event.id, userId);

  if (active) {
    if (now <= active.deadline_at) {
      const remainingMs = Math.max(0, active.deadline_at - now);
      return {
        completed: false,
        startedAt: active.started_at,
        deadlineAt: active.deadline_at,
        remainingMs,
        durationMs,
        question: sanitizeAssignmentForClient({
          ...active,
          assignment_id: active.id
        })
      };
    }

    // Active question expired -> auto-submit timeout
    const autoTimedOut = db.transaction(() =>
      persistTimeoutAttempt(db, { assignment: active, event, now })
    )();
    if (autoTimedOut) {
      broadcastLeaderboard(io, db, event.id);
    }
  }

  // Start next PENDING question
  const nextPending = db
    .prepare(`
      SELECT a.*, q.theme, q.category, q.title, q.question_text, q.code_snippet
      FROM student_question_assignments a
      JOIN questions q ON q.id = a.question_id
      WHERE a.event_id = ? AND a.user_id = ? AND a.status = 'PENDING'
      ORDER BY a.sequence_order ASC
      LIMIT 1
    `)
    .get(event.id, userId);

  if (!nextPending) {
    db.prepare(`
      UPDATE event_participants
      SET status = 'COMPLETED'
      WHERE event_id = ? AND user_id = ? AND is_disqualified = 0
    `).run(event.id, userId);

    return {
      completed: true,
      question: null,
      leaderboard: getLeaderboard(db, event.id)
    };
  }

  const startedAt = now;
  const deadlineAt = now + durationMs;

  db.prepare(`
    UPDATE student_question_assignments
    SET status = 'ACTIVE', started_at = ?, deadline_at = ?
    WHERE id = ? AND status = 'PENDING'
  `).run(startedAt, deadlineAt, nextPending.id);

  return {
    completed: false,
    startedAt,
    deadlineAt,
    remainingMs: durationMs,
    durationMs,
    question: sanitizeAssignmentForClient({
      ...nextPending,
      assignment_id: nextPending.id,
      status: 'ACTIVE'
    })
  };
}

export function submitAnswer(db, { eventId, userId, assignmentId, selectedOptionId, now = Date.now(), io = null }) {
  const event = eventId
    ? db.prepare('SELECT * FROM events WHERE id = ?').get(eventId)
    : ensureDefaultEvent(db);
  const durationMs = event.question_duration_ms || 10000;

  const participant = ensureParticipantJoined(db, { eventId: event.id, userId });
  if (participant.is_disqualified) {
    const err = new Error('Participant is disqualified');
    err.status = 403;
    throw err;
  }

  const outcome = db.transaction(() => {
    const assignment = db
      .prepare(`
        SELECT a.*, q.correct_option, q.explanation
        FROM student_question_assignments a
        JOIN questions q ON q.id = a.question_id
        WHERE a.id = ? AND a.event_id = ? AND a.user_id = ?
      `)
      .get(assignmentId, event.id, userId);

    if (!assignment) {
      const err = new Error('Assignment not found');
      err.status = 404;
      throw err;
    }

    if (assignment.status !== 'ACTIVE') {
      const err = new Error('Duplicate or inactive submission rejected');
      err.status = 409;
      throw err;
    }

    // Check server-authoritative deadline
    if (now > assignment.deadline_at) {
      persistTimeoutAttempt(db, { assignment, event, now });
      const shuffled = JSON.parse(assignment.shuffled_options_json);
      const correctOpt = shuffled.find((o) => o.originalKey === assignment.correct_option);
      return {
        isTimeout: true,
        isCorrect: false,
        correctOptionId: correctOpt?.displayId || null,
        explanation: assignment.explanation,
        basePoints: 0,
        speedBonus: 0,
        totalPoints: 0,
        responseTimeMs: durationMs,
        transitionDurationMs: event.transition_duration_ms || 2000
      };
    }

    const shuffled = JSON.parse(assignment.shuffled_options_json);
    const chosen = shuffled.find((o) => o.displayId === selectedOptionId);
    if (!chosen) {
      const err = new Error('Invalid option ID');
      err.status = 400;
      throw err;
    }

    const correctOpt = shuffled.find((o) => o.originalKey === assignment.correct_option);
    const isCorrect = chosen.originalKey === assignment.correct_option;
    const remainingMs = Math.max(0, assignment.deadline_at - now);
    const responseTimeMs = Math.max(0, now - assignment.started_at);

    const basePoints = isCorrect ? 100 : 0;
    const speedBonus = isCorrect ? Math.floor((remainingMs / durationMs) * 50) : 0;
    const totalPoints = basePoints + speedBonus;

    const updated = db
      .prepare(`
        UPDATE student_question_assignments
        SET status = 'SUBMITTED'
        WHERE id = ? AND status = 'ACTIVE'
      `)
      .run(assignment.id);

    if (updated.changes === 0) {
      const err = new Error('Duplicate submission rejected');
      err.status = 409;
      throw err;
    }

    db.prepare(`
      INSERT INTO attempts (
        id, assignment_id, event_id, user_id, selected_option,
        is_correct, response_time_ms, base_points, speed_bonus, total_points, submitted_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      crypto.randomUUID(),
      assignment.id,
      event.id,
      userId,
      chosen.displayId,
      isCorrect ? 1 : 0,
      responseTimeMs,
      basePoints,
      speedBonus,
      totalPoints,
      now
    );

    db.prepare(`
      UPDATE event_participants
      SET score = score + ?, total_response_time_ms = total_response_time_ms + ?
      WHERE event_id = ? AND user_id = ?
    `).run(totalPoints, responseTimeMs, event.id, userId);

    return {
      isTimeout: false,
      isCorrect,
      correctOptionId: correctOpt?.displayId || null,
      explanation: assignment.explanation,
      basePoints,
      speedBonus,
      totalPoints,
      responseTimeMs,
      transitionDurationMs: event.transition_duration_ms || 2000
    };
  })();

  const leaderboard = broadcastLeaderboard(io, db, event.id) || getLeaderboard(db, event.id);
  const entry = leaderboard.find((p) => p.userId === userId);

  return {
    ...outcome,
    rank: entry?.rank || null,
    totalScore: entry?.score ?? 0
  };
}

export function processExpiredAssignments(db, { now = Date.now(), io = null } = {}) {
  const expiredRows = db
    .prepare(`
      SELECT a.*, e.question_duration_ms
      FROM student_question_assignments a
      JOIN events e ON e.id = a.event_id
      WHERE a.status = 'ACTIVE' AND a.deadline_at IS NOT NULL AND a.deadline_at < ?
    `)
    .all(now);

  if (expiredRows.length === 0) return 0;

  const touchedEvents = new Set();
  const runBatch = db.transaction(() => {
    let count = 0;
    for (const row of expiredRows) {
      const ok = persistTimeoutAttempt(db, {
        assignment: row,
        event: { question_duration_ms: row.question_duration_ms },
        now
      });
      if (ok) {
        count += 1;
        touchedEvents.add(row.event_id);
      }
    }
    return count;
  });

  const processed = runBatch();
  for (const eventId of touchedEvents) {
    broadcastLeaderboard(io, db, eventId);
  }
  return processed;
}
