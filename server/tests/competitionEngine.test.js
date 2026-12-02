import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createDatabase } from '../src/db/connection.js';
import { runMigrations } from '../src/db/migrate.js';
import { loadAndValidateQuestionBank, seedQuestionsIntoDb } from '../src/services/questionBankService.js';
import { ensureDefaultEvent } from '../src/services/assignmentService.js';
import {
  startOrResumeQuestion,
  submitAnswer,
  processExpiredAssignments,
  getLeaderboard
} from '../src/services/competitionService.js';
import { createDevEmailAdapter } from '../src/services/emailAdapter.js';
import { createApp } from '../src/app.js';

function setupCompetitionDb() {
  const db = createDatabase(':memory:');
  runMigrations(db);
  const { questions } = loadAndValidateQuestionBank();
  seedQuestionsIntoDb(db, questions);
  const event = ensureDefaultEvent(db);
  db.prepare("INSERT INTO users (id, email, nickname, is_verified) VALUES ('u1', 's1@care.ac.in', 'FAST_CODER', 1)").run();
  db.prepare("INSERT INTO users (id, email, nickname, is_verified) VALUES ('u2', 's2@care.ac.in', 'SLOW_CODER', 1)").run();
  return { db, event };
}

test('Server-authoritative timer records started_at & deadline_at and never resets on refresh', () => {
  const { db, event } = setupCompetitionDb();
  const t0 = 1_700_000_000_000;

  const first = startOrResumeQuestion(db, { eventId: event.id, userId: 'u1', now: t0 });
  assert.equal(first.startedAt, t0);
  assert.equal(first.deadlineAt, t0 + 10000);
  assert.equal(first.remainingMs, 10000);

  // Refresh 3.5 seconds later -> remainingMs must be 6500, not 10000
  const resumed = startOrResumeQuestion(db, { eventId: event.id, userId: 'u1', now: t0 + 3500 });
  assert.equal(resumed.question.assignmentId, first.question.assignmentId);
  assert.equal(resumed.startedAt, t0);
  assert.equal(resumed.deadlineAt, t0 + 10000);
  assert.equal(resumed.remainingMs, 6500);

  db.close();
});

test('Scoring formula awards 100 + floor(remaining_fraction * 50) and rejects duplicate submissions', () => {
  const { db, event } = setupCompetitionDb();
  const t0 = 1_700_000_000_000;

  const { question } = startOrResumeQuestion(db, { eventId: event.id, userId: 'u1', now: t0 });
  const row = db
    .prepare(`
      SELECT a.shuffled_options_json, q.correct_option
      FROM student_question_assignments a
      JOIN questions q ON q.id = a.question_id
      WHERE a.id = ?
    `)
    .get(question.assignmentId);

  const correctDisplayId = JSON.parse(row.shuffled_options_json).find(
    (o) => o.originalKey === row.correct_option
  ).displayId;

  // Answer at +4000ms (6000ms remaining -> floor(0.6 * 50) = 30 bonus -> 130 total)
  const result = submitAnswer(db, {
    eventId: event.id,
    userId: 'u1',
    assignmentId: question.assignmentId,
    selectedOptionId: correctDisplayId,
    now: t0 + 4000
  });

  assert.equal(result.isCorrect, true);
  assert.equal(result.basePoints, 100);
  assert.equal(result.speedBonus, 30);
  assert.equal(result.totalPoints, 130);
  assert.equal(result.rank, 1);
  assert.equal(result.transitionDurationMs, 2000);

  // Duplicate submission must fail with 409
  assert.throws(
    () =>
      submitAnswer(db, {
        eventId: event.id,
        userId: 'u1',
        assignmentId: question.assignmentId,
        selectedOptionId: correctDisplayId,
        now: t0 + 4100
      }),
    (err) => err.status === 409
  );

  db.close();
});

test('Expired question submission records TIMEOUT with 0 points and processExpiredAssignments sweeps stale questions', () => {
  const { db, event } = setupCompetitionDb();
  const t0 = 1_700_000_000_000;

  const q1 = startOrResumeQuestion(db, { eventId: event.id, userId: 'u1', now: t0 });
  // Submit 2 seconds after deadline
  const expiredResult = submitAnswer(db, {
    eventId: event.id,
    userId: 'u1',
    assignmentId: q1.question.assignmentId,
    selectedOptionId: 'opt_1',
    now: t0 + 12000
  });

  assert.equal(expiredResult.isTimeout, true);
  assert.equal(expiredResult.totalPoints, 0);

  // Start u2's question and let background sweep expire it
  startOrResumeQuestion(db, { eventId: event.id, userId: 'u2', now: t0 });
  const swept = processExpiredAssignments(db, { now: t0 + 11000 });
  assert.equal(swept, 1);

  db.close();
});

test('Leaderboard sorts by total score DESC and uses totalResponseTimeMs ASC as tie-breaker', () => {
  const { db, event } = setupCompetitionDb();
  const t0 = 1_700_000_000_000;

  // Give both users identical score (130) but u1 faster than u2
  db.prepare('UPDATE event_participants SET score = 130, total_response_time_ms = 2500 WHERE user_id = ?').run('u1');
  // Ensure participants exist first
  startOrResumeQuestion(db, { eventId: event.id, userId: 'u1', now: t0 });
  startOrResumeQuestion(db, { eventId: event.id, userId: 'u2', now: t0 });
  db.prepare('UPDATE event_participants SET score = 130, total_response_time_ms = 2500 WHERE user_id = ?').run('u1');
  db.prepare('UPDATE event_participants SET score = 130, total_response_time_ms = 6000 WHERE user_id = ?').run('u2');

  const lb = getLeaderboard(db, event.id);
  assert.equal(lb[0].userId, 'u1');
  assert.equal(lb[1].userId, 'u2');

  db.close();
});

test('Concurrent race-condition submissions over HTTP allow only 1 accepted attempt', async () => {
  const db = createDatabase(':memory:');
  runMigrations(db);
  const { questions } = loadAndValidateQuestionBank();
  seedQuestionsIntoDb(db, questions);
  const emailAdapter = createDevEmailAdapter();
  const app = createApp({ db, emailAdapter, rateLimitOptions: { otpRequestMax: 50, otpVerifyMax: 50 } });

  const agent = request.agent(app);
  await agent.post('/api/v1/auth/student/request-otp').send({ email: 'race@care.ac.in' });
  const otp = emailAdapter.sentMessages[0].otp;
  await agent.post('/api/v1/auth/student/verify-otp').send({ email: 'race@care.ac.in', otp });

  const curRes = await agent.get('/api/v1/arena/current-question');
  assert.equal(curRes.status, 200);
  const assignmentId = curRes.body.question.assignmentId;

  const responses = await Promise.all([
    agent.post('/api/v1/arena/submit').send({ assignmentId, selectedOptionId: 'opt_1' }),
    agent.post('/api/v1/arena/submit').send({ assignmentId, selectedOptionId: 'opt_2' }),
    agent.post('/api/v1/arena/submit').send({ assignmentId, selectedOptionId: 'opt_3' })
  ]);

  const statuses = responses.map((r) => r.status).sort();
  assert.deepEqual(statuses, [200, 409, 409]);

  db.close();
});
