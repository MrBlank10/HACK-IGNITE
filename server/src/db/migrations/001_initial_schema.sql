-- HACK-IGNITE Initial Database Schema (SQLite)

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  nickname TEXT UNIQUE COLLATE NOCASE,
  is_verified INTEGER NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admins (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'ADMIN' CHECK(role IN ('ADMIN')),
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS otp_verifications (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL COLLATE NOCASE,
  otp_hash TEXT NOT NULL,
  expires_at INTEGER NOT NULL, -- Unix epoch ms
  attempts INTEGER NOT NULL DEFAULT 0,
  consumed_at INTEGER,         -- Unix epoch ms when verified
  created_at INTEGER NOT NULL  -- Unix epoch ms
);

CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'LOBBY' CHECK(status IN ('SETUP', 'LOBBY', 'RUNNING', 'PAUSED', 'ENDED')),
  question_duration_ms INTEGER NOT NULL DEFAULT 10000,
  transition_duration_ms INTEGER NOT NULL DEFAULT 2000,
  started_at INTEGER,
  paused_at INTEGER,
  ended_at INTEGER,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS event_participants (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  score INTEGER NOT NULL DEFAULT 0,
  strikes INTEGER NOT NULL DEFAULT 0,
  is_disqualified INTEGER NOT NULL DEFAULT 0,
  disqualified_reason TEXT,
  status TEXT NOT NULL DEFAULT 'LOBBY' CHECK(status IN ('LOBBY', 'ANSWERING', 'COMPLETED', 'DISQUALIFIED')),
  joined_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(event_id, user_id)
);

CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY,
  theme TEXT NOT NULL CHECK(theme IN ('KOLLYWOOD', 'CRICKET')),
  category TEXT NOT NULL CHECK(category IN ('QUICK_FIRE', 'GUESS_OUTPUT', 'DEBUG', 'LOGIC', 'FINAL_BOSS')),
  title TEXT NOT NULL,
  question_text TEXT NOT NULL,
  code_snippet TEXT,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_option TEXT NOT NULL CHECK(correct_option IN ('A', 'B', 'C', 'D')),
  explanation TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS student_question_assignments (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  sequence_order INTEGER NOT NULL, -- 1 to 15
  shuffled_options_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK(status IN ('PENDING', 'ACTIVE', 'SUBMITTED', 'TIMEOUT', 'INVALIDATED')),
  started_at INTEGER,
  UNIQUE(event_id, user_id, sequence_order),
  UNIQUE(event_id, user_id, question_id)
);

CREATE TABLE IF NOT EXISTS attempts (
  id TEXT PRIMARY KEY,
  assignment_id TEXT NOT NULL UNIQUE REFERENCES student_question_assignments(id) ON DELETE CASCADE,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  selected_option TEXT,
  is_correct INTEGER NOT NULL DEFAULT 0,
  response_time_ms INTEGER,
  base_points INTEGER NOT NULL DEFAULT 0,
  speed_bonus INTEGER NOT NULL DEFAULT 0,
  total_points INTEGER NOT NULL DEFAULT 0,
  submitted_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS security_incidents (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assignment_id TEXT REFERENCES student_question_assignments(id) ON DELETE SET NULL,
  violation_type TEXT NOT NULL,
  strike_number INTEGER NOT NULL,
  action_taken TEXT NOT NULL,
  metadata_json TEXT,
  created_at INTEGER NOT NULL
);

-- Indexes for fast lookups
CREATE INDEX IF NOT EXISTS idx_otp_email_created ON otp_verifications(email, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_participants_event_score ON event_participants(event_id, score DESC);
CREATE INDEX IF NOT EXISTS idx_assignments_event_user_seq ON student_question_assignments(event_id, user_id, sequence_order);
CREATE INDEX IF NOT EXISTS idx_incidents_event_user ON security_incidents(event_id, user_id);
