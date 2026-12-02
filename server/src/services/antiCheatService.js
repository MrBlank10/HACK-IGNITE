import crypto from 'crypto';
import { ensureDefaultEvent } from './assignmentService.js';
import { ensureParticipantJoined, broadcastLeaderboard } from './competitionService.js';

export function reportViolation(
  db,
  { eventId, userId, assignmentId = null, violationType = 'VISIBILITY_HIDDEN', metadata = null, now = Date.now(), io = null }
) {
  const event = eventId
    ? db.prepare('SELECT * FROM events WHERE id = ?').get(eventId)
    : ensureDefaultEvent(db);

  const participant = ensureParticipantJoined(db, { eventId: event.id, userId });
  if (participant.is_disqualified) {
    const err = new Error('Participant is already disqualified');
    err.status = 403;
    throw err;
  }

  const outcome = db.transaction(() => {
    // Find the student's active question (either matching assignmentId or current ACTIVE)
    const active = assignmentId
      ? db
          .prepare(`
            SELECT * FROM student_question_assignments
            WHERE id = ? AND event_id = ? AND user_id = ? AND status = 'ACTIVE'
          `)
          .get(assignmentId, event.id, userId)
      : db
          .prepare(`
            SELECT * FROM student_question_assignments
            WHERE event_id = ? AND user_id = ? AND status = 'ACTIVE'
            LIMIT 1
          `)
          .get(event.id, userId);

    // Prevent duplicate violation events from adding multiple strikes for the same question
    if (!active) {
      return {
        duplicateOrInactive: true,
        invalidated: false,
        strikes: participant.strikes,
        isDisqualified: Boolean(participant.is_disqualified)
      };
    }

    // Atomically invalidate the active question
    const invalidated = db
      .prepare(`
        UPDATE student_question_assignments
        SET status = 'INVALIDATED'
        WHERE id = ? AND status = 'ACTIVE'
      `)
      .run(active.id);

    if (invalidated.changes === 0) {
      return {
        duplicateOrInactive: true,
        invalidated: false,
        strikes: participant.strikes,
        isDisqualified: Boolean(participant.is_disqualified)
      };
    }

    // Award 0 points in attempts
    db.prepare(`
      INSERT INTO attempts (
        id, assignment_id, event_id, user_id, selected_option,
        is_correct, response_time_ms, base_points, speed_bonus, total_points, submitted_at
      ) VALUES (?, ?, ?, ?, NULL, 0, ?, 0, 0, 0, ?)
    `).run(
      crypto.randomUUID(),
      active.id,
      event.id,
      userId,
      Math.max(0, now - (active.started_at || now)),
      now
    );

    const nextStrikes = participant.strikes + 1;
    const isDisqualified = nextStrikes >= 3 ? 1 : 0;
    const actionTaken = isDisqualified
      ? 'DISQUALIFIED (3 STRIKES)'
      : `QUESTION_VOIDED (STRIKE ${nextStrikes}/3)`;

    db.prepare(`
      UPDATE event_participants
      SET
        strikes = ?,
        is_disqualified = ?,
        disqualified_reason = CASE WHEN ? = 1 THEN 'Three strikes for tab-switch violations' ELSE disqualified_reason END,
        status = CASE WHEN ? = 1 THEN 'DISQUALIFIED' ELSE status END
      WHERE event_id = ? AND user_id = ?
    `).run(nextStrikes, isDisqualified, isDisqualified, isDisqualified, event.id, userId);

    const incidentId = crypto.randomUUID();
    db.prepare(`
      INSERT INTO security_incidents (
        id, event_id, user_id, assignment_id, violation_type, strike_number, action_taken, metadata_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      incidentId,
      event.id,
      userId,
      active.id,
      violationType,
      nextStrikes,
      actionTaken,
      metadata ? JSON.stringify(metadata) : null,
      now
    );

    const user = db.prepare('SELECT nickname, email FROM users WHERE id = ?').get(userId);

    return {
      duplicateOrInactive: false,
      invalidated: true,
      invalidatedAssignmentId: active.id,
      invalidatedSequence: active.sequence_order,
      strikes: nextStrikes,
      isDisqualified: Boolean(isDisqualified),
      actionTaken,
      incident: {
        id: incidentId,
        userId,
        nickname: user?.nickname || user?.email || userId,
        violationType,
        strikeNumber: nextStrikes,
        actionTaken,
        questionSeq: active.sequence_order,
        createdAt: now
      }
    };
  })();

  if (!outcome.duplicateOrInactive && io) {
    io.of('/admin').emit('admin:security_incident', outcome.incident);
    broadcastLeaderboard(io, db, event.id);
  }

  return outcome;
}

export function getAdminIncidents(db, eventId) {
  return db
    .prepare(`
      SELECT
        si.id,
        si.user_id AS userId,
        u.nickname,
        u.email,
        si.assignment_id AS assignmentId,
        sqa.sequence_order AS questionSeq,
        si.violation_type AS violationType,
        si.strike_number AS strikeNumber,
        si.action_taken AS actionTaken,
        si.metadata_json AS metadataJson,
        si.created_at AS createdAt
      FROM security_incidents si
      JOIN users u ON u.id = si.user_id
      LEFT JOIN student_question_assignments sqa ON sqa.id = si.assignment_id
      WHERE si.event_id = ?
      ORDER BY si.created_at DESC
    `)
    .all(eventId);
}

export function getAdminParticipants(db, eventId) {
  return db
    .prepare(`
      SELECT
        ep.user_id AS userId,
        u.nickname,
        u.email,
        ep.score,
        ep.total_response_time_ms AS totalResponseTimeMs,
        ep.strikes,
        ep.is_disqualified AS isDisqualified,
        ep.disqualified_reason AS disqualifiedReason,
        ep.status
      FROM event_participants ep
      JOIN users u ON u.id = ep.user_id
      WHERE ep.event_id = ?
      ORDER BY ep.is_disqualified ASC, ep.score DESC, ep.total_response_time_ms ASC
    `)
    .all(eventId)
    .map((r) => ({ ...r, isDisqualified: Boolean(r.isDisqualified) }));
}

export function reviewParticipantStrikes(db, { eventId, userId, action, reason = null, io = null }) {
  const participant = db
    .prepare('SELECT * FROM event_participants WHERE event_id = ? AND user_id = ?')
    .get(eventId, userId);

  if (!participant) {
    const err = new Error('Participant not found');
    err.status = 404;
    throw err;
  }

  if (action === 'CLEAR_STRIKES') {
    db.prepare(`
      UPDATE event_participants
      SET strikes = 0, is_disqualified = 0, disqualified_reason = NULL, status = 'ANSWERING'
      WHERE event_id = ? AND user_id = ?
    `).run(eventId, userId);
  } else if (action === 'DISQUALIFY') {
    db.prepare(`
      UPDATE event_participants
      SET strikes = 3, is_disqualified = 1, disqualified_reason = ?, status = 'DISQUALIFIED'
      WHERE event_id = ? AND user_id = ?
    `).run(reason || 'Manually disqualified by admin', eventId, userId);
  } else {
    const err = new Error('Invalid review action');
    err.status = 400;
    throw err;
  }

  broadcastLeaderboard(io, db, eventId);
  return db
    .prepare('SELECT user_id AS userId, strikes, is_disqualified AS isDisqualified, status FROM event_participants WHERE event_id = ? AND user_id = ?')
    .get(eventId, userId);
}
