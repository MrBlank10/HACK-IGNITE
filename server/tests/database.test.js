import test from 'node:test';
import assert from 'node:assert/strict';
import { createDatabase } from '../src/db/connection.js';
import { runMigrations } from '../src/db/migrate.js';
import { seedAdmin } from '../src/scripts/seedAdmin.js';

const EXPECTED_TABLES = [
  'users',
  'admins',
  'otp_verifications',
  'events',
  'event_participants',
  'questions',
  'student_question_assignments',
  'attempts',
  'security_incidents'
];

test('Database migrations create all 9 required tables and are idempotent', () => {
  const db = createDatabase(':memory:');
  const firstRun = runMigrations(db);
  assert.ok(firstRun.includes('001_initial_schema.sql'));

  const tables = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
    .all()
    .map((r) => r.name);

  for (const expected of EXPECTED_TABLES) {
    assert.ok(tables.includes(expected), `Missing table: ${expected}`);
  }

  const secondRun = runMigrations(db);
  assert.deepEqual(secondRun, []);
  db.close();
});

test('Users table enforces one account per email and unique nicknames', () => {
  const db = createDatabase(':memory:');
  runMigrations(db);

  db.prepare('INSERT INTO users (id, email, nickname, is_verified) VALUES (?, ?, ?, 1)').run(
    'u1',
    '21cs001@care.ac.in',
    'THALA_07'
  );

  assert.throws(() => {
    db.prepare('INSERT INTO users (id, email, nickname, is_verified) VALUES (?, ?, ?, 1)').run(
      'u2',
      '21cs001@care.ac.in',
      'OTHER_NAME'
    );
  });

  assert.throws(() => {
    db.prepare('INSERT INTO users (id, email, nickname, is_verified) VALUES (?, ?, ?, 1)').run(
      'u3',
      '21cs002@care.ac.in',
      'THALA_07'
    );
  });

  db.close();
});

test('seedAdmin stores bcrypt password hash and never plaintext', () => {
  const db = createDatabase(':memory:');
  runMigrations(db);

  const plainPassword = 'SuperSecretAdminPassword!99';
  seedAdmin(db, {
    email: 'admin@care.ac.in',
    password: plainPassword,
    name: 'OPS_ADMIN'
  });

  const admin = db.prepare('SELECT * FROM admins WHERE email = ?').get('admin@care.ac.in');
  assert.ok(admin);
  assert.notEqual(admin.password_hash, plainPassword);
  assert.ok(admin.password_hash.startsWith('$2'));
  db.close();
});
