import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createDatabase } from '../src/db/connection.js';
import { runMigrations } from '../src/db/migrate.js';
import { seedAdmin } from '../src/scripts/seedAdmin.js';
import { createDevEmailAdapter } from '../src/services/emailAdapter.js';
import { createApp } from '../src/app.js';

function setupTestServer(rateLimitOptions = { otpRequestMax: 50, otpVerifyMax: 50, adminLoginMax: 50 }) {
  const db = createDatabase(':memory:');
  runMigrations(db);
  const emailAdapter = createDevEmailAdapter();
  const app = createApp({ db, emailAdapter, rateLimitOptions });
  return { db, emailAdapter, app };
}

test('Student auth rejects non-@care.ac.in emails', async () => {
  const { db, app } = setupTestServer();

  const invalidEmails = [
    'student@gmail.com',
    'hacker@care.ac.in.evil.com',
    'fake@notcare.ac.in',
    'invalid-email'
  ];

  for (const email of invalidEmails) {
    const res = await request(app).post('/api/v1/auth/student/request-otp').send({ email });
    assert.equal(res.status, 400, `Expected 400 for ${email}`);
  }

  db.close();
});

test('Student OTP flow: hashed storage, verification, httpOnly cookie, unique nickname, /me, and logout', async () => {
  const { db, emailAdapter, app } = setupTestServer();
  const agent = request.agent(app);

  // 1. Request OTP
  const reqRes = await agent
    .post('/api/v1/auth/student/request-otp')
    .send({ email: '21cs042@care.ac.in' });
  assert.equal(reqRes.status, 200);
  assert.equal(emailAdapter.sentMessages.length, 1);

  const sentOtp = emailAdapter.sentMessages[0].otp;
  assert.match(sentOtp, /^\d{6}$/);

  // Ensure OTP is hashed in SQLite, not plaintext
  const otpRow = db.prepare('SELECT otp_hash FROM otp_verifications WHERE email = ?').get('21cs042@care.ac.in');
  assert.ok(otpRow);
  assert.notEqual(otpRow.otp_hash, sentOtp);

  // 2. Verify OTP
  const verifyRes = await agent
    .post('/api/v1/auth/student/verify-otp')
    .send({ email: '21cs042@care.ac.in', otp: sentOtp });
  assert.equal(verifyRes.status, 200);
  assert.equal(verifyRes.body.user.email, '21cs042@care.ac.in');
  assert.equal(verifyRes.body.user.role, 'STUDENT');
  assert.ok(verifyRes.headers['set-cookie']?.[0].includes('HttpOnly'));

  // 3. Set Nickname
  const nickRes = await agent
    .post('/api/v1/auth/student/nickname')
    .send({ nickname: 'CYBER_CHITTI' });
  assert.equal(nickRes.status, 200);
  assert.equal(nickRes.body.user.nickname, 'CYBER_CHITTI');

  // 4. Session check (/me)
  const meRes = await agent.get('/api/v1/auth/me');
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.user.nickname, 'CYBER_CHITTI');

  // 5. Student cannot access admin routes (403)
  const forbiddenRes = await agent.get('/api/v1/admin/status');
  assert.equal(forbiddenRes.status, 403);

  // 6. Logout clears session
  const logoutRes = await agent.post('/api/v1/auth/logout');
  assert.equal(logoutRes.status, 200);
  const meAfterLogout = await agent.get('/api/v1/auth/me');
  assert.equal(meAfterLogout.status, 401);

  db.close();
});

test('Expired OTP is rejected after 5 minutes', async () => {
  const { db, emailAdapter, app } = setupTestServer();

  await request(app)
    .post('/api/v1/auth/student/request-otp')
    .send({ email: '21cs099@care.ac.in' });

  const sentOtp = emailAdapter.sentMessages[0].otp;

  // Force expiration in DB
  db.prepare('UPDATE otp_verifications SET expires_at = ? WHERE email = ?').run(
    Date.now() - 1000,
    '21cs099@care.ac.in'
  );

  const verifyRes = await request(app)
    .post('/api/v1/auth/student/verify-otp')
    .send({ email: '21cs099@care.ac.in', otp: sentOtp });

  assert.equal(verifyRes.status, 401);
  assert.match(verifyRes.body.error, /expired/i);

  db.close();
});

test('Rate limiter blocks excessive OTP requests', async () => {
  const { db, app } = setupTestServer({ otpRequestMax: 2, otpVerifyMax: 10, adminLoginMax: 10 });

  const r1 = await request(app).post('/api/v1/auth/student/request-otp').send({ email: 'a@care.ac.in' });
  const r2 = await request(app).post('/api/v1/auth/student/request-otp').send({ email: 'a@care.ac.in' });
  const r3 = await request(app).post('/api/v1/auth/student/request-otp').send({ email: 'a@care.ac.in' });

  assert.equal(r1.status, 200);
  assert.equal(r2.status, 200);
  assert.equal(r3.status, 429);

  db.close();
});

test('Admin login and role-based authorization', async () => {
  const { db, app } = setupTestServer();
  seedAdmin(db, {
    email: 'admin@care.ac.in',
    password: 'AdminPassword!123',
    name: 'ROOT_ADMIN'
  });

  const agent = request.agent(app);

  const badLogin = await agent
    .post('/api/v1/auth/admin/login')
    .send({ email: 'admin@care.ac.in', password: 'WrongPassword' });
  assert.equal(badLogin.status, 401);

  const goodLogin = await agent
    .post('/api/v1/auth/admin/login')
    .send({ email: 'admin@care.ac.in', password: 'AdminPassword!123' });
  assert.equal(goodLogin.status, 200);
  assert.equal(goodLogin.body.user.role, 'ADMIN');

  const adminStatus = await agent.get('/api/v1/admin/status');
  assert.equal(adminStatus.status, 200);
  assert.equal(adminStatus.body.status, 'OK');

  db.close();
});
