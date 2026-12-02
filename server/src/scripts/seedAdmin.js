import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { createDatabase } from '../db/connection.js';
import { runMigrations } from '../db/migrate.js';
import { env } from '../config/env.js';

export function seedAdmin(db, { email, password, name }) {
  if (!email || !password || password.length < 8) {
    throw new Error('Admin email and password (min 8 chars) are required.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = bcrypt.hashSync(password, 12);

  const existing = db.prepare('SELECT id FROM admins WHERE email = ?').get(normalizedEmail);
  if (existing) {
    db.prepare(`
      UPDATE admins
      SET name = ?, password_hash = ?, is_active = 1, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(name || 'ROOT_ADMIN', passwordHash, existing.id);
    return { id: existing.id, email: normalizedEmail, updated: true };
  }

  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO admins (id, email, name, password_hash, role, is_active)
    VALUES (?, ?, ?, ?, 'ADMIN', 1)
  `).run(id, normalizedEmail, name || 'ROOT_ADMIN', passwordHash);

  return { id, email: normalizedEmail, updated: false };
}

// CLI execution: `npm run seed:admin`
if (process.argv[1] && process.argv[1].endsWith('seedAdmin.js')) {
  const email = process.env.ADMIN_SEED_EMAIL || process.argv[2];
  const password = process.env.ADMIN_SEED_PASSWORD || process.argv[3];
  const name = process.env.ADMIN_SEED_NAME || 'ROOT_ADMIN';

  if (!email || !password) {
    console.error('Usage: ADMIN_SEED_EMAIL=... ADMIN_SEED_PASSWORD=... npm run seed:admin');
    process.exit(1);
  }

  const db = createDatabase(env.dbPath);
  runMigrations(db);
  const result = seedAdmin(db, { email, password, name });
  console.log(
    `[SEED:ADMIN] ${result.updated ? 'Updated' : 'Created'} admin: ${result.email} (${result.id})`
  );
  db.close();
}
