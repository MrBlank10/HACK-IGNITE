import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createDatabase } from '../src/db/connection.js';
import { runMigrations } from '../src/db/migrate.js';
import { loadAndValidateQuestionBank, seedQuestionsIntoDb } from '../src/services/questionBankService.js';
import { ensureDefaultEvent, getOrCreateStudentAssignment } from '../src/services/assignmentService.js';
import { createDevEmailAdapter } from '../src/services/emailAdapter.js';
import { createApp } from '../src/app.js';

test('Question bank in assets/question-bank/questions.json passes full validation', () => {
  const { questions, stats } = loadAndValidateQuestionBank();
  assert.equal(questions.length, 50);
  assert.equal(stats.themes.KOLLYWOOD, 25);
  assert.equal(stats.themes.CRICKET, 25);
  assert.equal(stats.categories.QUICK_FIRE, 14);
  assert.equal(stats.categories.GUESS_OUTPUT, 14);
  assert.equal(stats.categories.DEBUG, 10);
  assert.equal(stats.categories.LOGIC, 10);
  assert.equal(stats.categories.FINAL_BOSS, 2);
});

test('Assignment service enforces 4/4/3/3/1 quota, unique IDs, persistence on refresh, and per-student option shuffling', () => {
  const db = createDatabase(':memory:');
  runMigrations(db);
  const { questions } = loadAndValidateQuestionBank();
  seedQuestionsIntoDb(db, questions);
  const event = ensureDefaultEvent(db);

  db.prepare("INSERT INTO users (id, email, nickname, is_verified) VALUES ('u1', 's1@care.ac.in', 'S1', 1)").run();
  db.prepare("INSERT INTO users (id, email, nickname, is_verified) VALUES ('u2', 's2@care.ac.in', 'S2', 1)").run();

  const deck1First = getOrCreateStudentAssignment(db, { eventId: event.id, userId: 'u1' });
  const deck1Refresh = getOrCreateStudentAssignment(db, { eventId: event.id, userId: 'u1' });

  // Exact 15 questions
  assert.equal(deck1First.length, 15);

  // No duplicate question IDs
  const uniqueIds = new Set(deck1First.map((r) => r.question_id));
  assert.equal(uniqueIds.size, 15);

  // Exact category quota
  const counts = deck1First.reduce((acc, r) => {
    acc[r.category] = (acc[r.category] || 0) + 1;
    return acc;
  }, {});
  assert.equal(counts.QUICK_FIRE, 4);
  assert.equal(counts.GUESS_OUTPUT, 4);
  assert.equal(counts.DEBUG, 3);
  assert.equal(counts.LOGIC, 3);
  assert.equal(counts.FINAL_BOSS, 1);
  assert.equal(deck1First[14].category, 'FINAL_BOSS');

  // Persisted across refresh (identical order and shuffled options)
  assert.deepEqual(
    deck1First.map((r) => ({ id: r.question_id, opts: r.shuffled_options_json })),
    deck1Refresh.map((r) => ({ id: r.question_id, opts: r.shuffled_options_json }))
  );

  // Second student gets independent assignment & option shuffling
  const deck2 = getOrCreateStudentAssignment(db, { eventId: event.id, userId: 'u2' });
  assert.equal(deck2.length, 15);
  const sameOrder = deck1First.every((r, idx) => r.question_id === deck2[idx].question_id);
  assert.equal(sameOrder, false);

  db.close();
});

test('Student Arena API returns persisted assignment without leaking answer keys or explanations', async () => {
  const db = createDatabase(':memory:');
  runMigrations(db);
  const { questions } = loadAndValidateQuestionBank();
  seedQuestionsIntoDb(db, questions);
  const emailAdapter = createDevEmailAdapter();
  const app = createApp({ db, emailAdapter, rateLimitOptions: { otpRequestMax: 50, otpVerifyMax: 50 } });

  const agent = request.agent(app);
  await agent.post('/api/v1/auth/student/request-otp').send({ email: '21cs050@care.ac.in' });
  const otp = emailAdapter.sentMessages[0].otp;
  await agent.post('/api/v1/auth/student/verify-otp').send({ email: '21cs050@care.ac.in', otp });

  const res1 = await agent.get('/api/v1/arena/assignment');
  assert.equal(res1.status, 200);
  assert.equal(res1.body.total, 15);
  assert.equal(res1.body.questions.length, 15);

  const q1 = res1.body.questions[0];
  assert.equal(q1.options.length, 4);
  assert.equal(q1.correctOption, undefined);
  assert.equal(q1.correct_option, undefined);
  assert.equal(q1.explanation, undefined);
  assert.equal(q1.options[0].originalKey, undefined);

  // Refresh returns identical assignment
  const res2 = await agent.get('/api/v1/arena/assignment');
  assert.equal(res2.status, 200);
  assert.deepEqual(res1.body.questions, res2.body.questions);

  const curRes = await agent.get('/api/v1/arena/current-question');
  assert.equal(curRes.status, 200);
  assert.equal(curRes.body.question.assignmentId, q1.assignmentId);
  assert.equal(curRes.body.question.correctOption, undefined);

  db.close();
});
