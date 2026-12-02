import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createDatabase } from '../src/db/connection.js';
import { runMigrations } from '../src/db/migrate.js';
import { loadAndValidateQuestionBank, seedQuestionsIntoDb } from '../src/services/questionBankService.js';
import { ensureDefaultEvent } from '../src/services/assignmentService.js';
import { startOrResumeQuestion, submitAnswer, getLeaderboard } from '../src/services/competitionService.js';
import { reportViolation, getAdminIncidents, getAdminParticipants, reviewParticipantStrikes } from '../src/services/antiCheatService.js';
import { createDevEmailAdapter } from '../src/services/emailAdapter.js';
import { createApp } from '../src/app.js';

function setupAntiCheatDb() {
  const db = createDatabase(':memory:');
  runMigrations(db);
  const { questions } = loadAndValidateQuestionBank();
  seedQuestionsIntoDb(db, questions);
  const event = ensureDefaultEvent(db);
  db.prepare("INSERT INTO users (id, email, nickname, is_verified) VALUES ('u1', 'cheater@care.ac.in', 'TAB_SWITCHER', 1)").run();
  return { db, event };
}

test('Violation atomically invalidates active question, awards 0 points, increments strike, and prevents duplicate strikes on same question', () => {
  const { db, event } = setupAntiCheatDb();
  const t0 = 1_700_000_000_000;

  const q1 = startOrResumeQuestion(db, { eventId: event.id, userId: 'u1', now: t0 });
  const v1 = reportViolation(db, {
    eventId: event.id,
    userId: 'u1',
    assignmentId: q1.question.assignmentId,
    violationType: 'VISIBILITY_HIDDEN',
    now: t0 + 1500
  });

  assert.equal(v1.invalidated, true);
  assert.equal(v1.strikes, 1);
  assert.equal(v1.isDisqualified, false);

  // Duplicate violation for the same question must NOT add another strike
  const v1Dup = reportViolation(db, {
    eventId: event.id,
    userId: 'u1',
    assignmentId: q1.question.assignmentId,
    violationType: 'VISIBILITY_HIDDEN',
    now: t0 + 1600
  });
  assert.equal(v1Dup.duplicateOrInactive, true);
  assert.equal(v1Dup.strikes, 1);

  // Cannot submit an answer to an invalidated question
  assert.throws(
    () =>
      submitAnswer(db, {
        eventId: event.id,
        userId: 'u1',
        assignmentId: q1.question.assignmentId,
        selectedOptionId: 'opt_1',
        now: t0 + 2000
      }),
    (err) => err.status === 409
  );

  db.close();
});

test('Three strikes immediately disqualifies participant, blocks answers/progression, excludes from rankings, but remains visible to admin', () => {
  const { db, event } = setupAntiCheatDb();
  const t0 = 1_700_000_000_000;

  for (let i = 0; i < 3; i += 1) {
    const q = startOrResumeQuestion(db, { eventId: event.id, userId: 'u1', now: t0 + i * 5000 });
    const res = reportViolation(db, {
      eventId: event.id,
      userId: 'u1',
      assignmentId: q.question.assignmentId,
      violationType: 'VISIBILITY_HIDDEN',
      now: t0 + i * 5000 + 1000
    });
    assert.equal(res.strikes, i + 1);
    assert.equal(res.isDisqualified, i === 2);
  }

  // Disqualified user cannot advance questions
  assert.throws(
    () => startOrResumeQuestion(db, { eventId: event.id, userId: 'u1', now: t0 + 20000 }),
    (err) => err.status === 403
  );

  // Excluded from competition rankings
  const leaderboard = getLeaderboard(db, event.id);
  assert.equal(leaderboard.length, 0);

  // Still visible to admins with incident history
  const adminParticipants = getAdminParticipants(db, event.id);
  assert.equal(adminParticipants.length, 1);
  assert.equal(adminParticipants[0].isDisqualified, true);
  assert.equal(adminParticipants[0].strikes, 3);

  const incidents = getAdminIncidents(db, event.id);
  assert.equal(incidents.length, 3);

  // Admin manual review can clear strikes and restore eligibility
  const reviewed = reviewParticipantStrikes(db, {
    eventId: event.id,
    userId: 'u1',
    action: 'CLEAR_STRIKES'
  });
  assert.equal(reviewed.strikes, 0);
  assert.equal(reviewed.isDisqualified, 0);

  const restoredLb = getLeaderboard(db, event.id);
  assert.equal(restoredLb.length, 1);

  db.close();
});

test('Student violation HTTP endpoint returns strike update and enforces disqualification', async () => {
  const db = createDatabase(':memory:');
  runMigrations(db);
  const { questions } = loadAndValidateQuestionBank();
  seedQuestionsIntoDb(db, questions);
  const emailAdapter = createDevEmailAdapter();
  const app = createApp({ db, emailAdapter, rateLimitOptions: { otpRequestMax: 50, otpVerifyMax: 50 } });

  const agent = request.agent(app);
  await agent.post('/api/v1/auth/student/request-otp').send({ email: 'vtest@care.ac.in' });
  const otp = emailAdapter.sentMessages[0].otp;
  await agent.post('/api/v1/auth/student/verify-otp').send({ email: 'vtest@care.ac.in', otp });

  const qRes = await agent.get('/api/v1/arena/current-question');
  const assignmentId = qRes.body.question.assignmentId;

  const vRes = await agent
    .post('/api/v1/arena/violation')
    .send({ assignmentId, violationType: 'VISIBILITY_HIDDEN' });
  assert.equal(vRes.status, 200);
  assert.equal(vRes.body.invalidated, true);
  assert.equal(vRes.body.strikes, 1);

  db.close();
});
