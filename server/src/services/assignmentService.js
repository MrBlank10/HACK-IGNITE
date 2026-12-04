import crypto from 'crypto';

function cryptoShuffle(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(0, i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function ensureDefaultEvent(db) {
  const existing = db.prepare('SELECT * FROM events ORDER BY created_at ASC LIMIT 1').get();
  if (existing) return existing;

  const id = 'evt_hack_arena_main';
  db.prepare(`
    INSERT INTO events (id, title, status, question_duration_ms, transition_duration_ms)
    VALUES (?, 'HACK-IGNITE // CARE CODING CHAMPIONSHIP', 'LOBBY', 10000, 2000)
  `).run(id);

  return db.prepare('SELECT * FROM events WHERE id = ?').get(id);
}

export function getOrCreateStudentAssignment(db, { eventId, userId }) {
  const existing = db
    .prepare(`
      SELECT
        a.id AS assignment_id,
        a.event_id,
        a.user_id,
        a.question_id,
        a.sequence_order,
        a.shuffled_options_json,
        a.status,
        a.started_at,
        q.theme,
        q.category,
        q.title,
        q.question_text,
        q.code_snippet
      FROM student_question_assignments a
      JOIN questions q ON q.id = a.question_id
      WHERE a.event_id = ? AND a.user_id = ?
      ORDER BY a.sequence_order ASC
    `)
    .all(eventId, userId);

  if (existing.length > 0) {
    return existing;
  }

  const byCategory = (category, limit) => {
    const rows = db
      .prepare('SELECT * FROM questions WHERE category = ? AND is_active = 1')
      .all(category);
    if (rows.length < limit) {
      throw new Error(`Not enough active questions in category ${category} (need ${limit}, found ${rows.length})`);
    }
    return cryptoShuffle(rows).slice(0, limit);
  };

  const quickFire = byCategory('QUICK_FIRE', 4);
  const guessOutput = byCategory('GUESS_OUTPUT', 4);
  const debug = byCategory('DEBUG', 3);
  const logic = byCategory('LOGIC', 3);
  const finalBoss = byCategory('FINAL_BOSS', 1);

  // Shuffle questions 1-14; place Final Boss at position 15
  const mainDeck = cryptoShuffle([...quickFire, ...guessOutput, ...debug, ...logic]);
  const fullDeck = [...mainDeck, ...finalBoss];

  const insertStmt = db.prepare(`
    INSERT INTO student_question_assignments (
      id, event_id, user_id, question_id, sequence_order, shuffled_options_json, status
    ) VALUES (?, ?, ?, ?, ?, ?, 'PENDING')
  `);

  const persist = db.transaction(() => {
    fullDeck.forEach((q, idx) => {
      const rawOptions = [
        { originalKey: 'A', text: q.option_a },
        { originalKey: 'B', text: q.option_b },
        { originalKey: 'C', text: q.option_c },
        { originalKey: 'D', text: q.option_d }
      ];

      const shuffled = cryptoShuffle(rawOptions).map((opt, optIdx) => ({
        displayId: `opt_${optIdx + 1}`,
        originalKey: opt.originalKey,
        text: opt.text
      }));

      insertStmt.run(
        crypto.randomUUID(),
        eventId,
        userId,
        q.id,
        idx + 1,
        JSON.stringify(shuffled)
      );
    });
  });

  persist();

  return db
    .prepare(`
      SELECT
        a.id AS assignment_id,
        a.event_id,
        a.user_id,
        a.question_id,
        a.sequence_order,
        a.shuffled_options_json,
        a.status,
        a.started_at,
        q.theme,
        q.category,
        q.title,
        q.question_text,
        q.code_snippet
      FROM student_question_assignments a
      JOIN questions q ON q.id = a.question_id
      WHERE a.event_id = ? AND a.user_id = ?
      ORDER BY a.sequence_order ASC
    `)
    .all(eventId, userId);
}

// Strictly scrub originalKey, correct_option, and explanation before sending to browser
export function sanitizeAssignmentForClient(row) {
  const parsedOptions = JSON.parse(row.shuffled_options_json);
  return {
    assignmentId: row.assignment_id,
    sequence: row.sequence_order,
    total: 15,
    status: row.status,
    theme: row.theme,
    category: row.category,
    title: row.title,
    question: row.question_text,
    codeSnippet: row.code_snippet,
    options: parsedOptions.map((opt) => ({
      id: opt.displayId,
      text: opt.text
    }))
  };
}
