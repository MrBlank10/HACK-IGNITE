import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createDatabase } from './connection.js';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_DIR = path.join(__dirname, 'migrations');

export function runMigrations(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL UNIQUE,
      applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const appliedRows = db.prepare('SELECT filename FROM schema_migrations').all();
  const appliedSet = new Set(appliedRows.map((r) => r.filename));

  const appliedNow = [];
  for (const file of files) {
    if (appliedSet.has(file)) continue;
    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
    const applyMigration = db.transaction(() => {
      db.exec(sql);
      db.prepare('INSERT INTO schema_migrations (filename) VALUES (?)').run(file);
    });
    applyMigration();
    appliedNow.push(file);
  }

  return appliedNow;
}

// Allow running directly via `npm run migrate`
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const db = createDatabase(env.dbPath);
  const applied = runMigrations(db);
  console.log(
    applied.length > 0
      ? `[MIGRATE] Applied migrations: ${applied.join(', ')}`
      : '[MIGRATE] Database is already up to date.'
  );
  db.close();
}
