import http from 'http';
import { env } from './config/env.js';
import { createSupabaseClient } from './db/supabaseClient.js';
import { createEmailAdapter } from './services/emailAdapter.js';
import { createApp } from './app.js';
import { attachSocketIO } from './sockets/index.js';

const supabase = createSupabaseClient();
let db = null;

if (!supabase) {
  if (process.env.VERCEL) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables.');
  }
  const { createDatabase } = await import('./db/connection.js');
  const { runMigrations } = await import('./db/migrate.js');
  const { loadAndValidateQuestionBank, seedQuestionsIntoDb } = await import('./services/questionBankService.js');

  db = createDatabase(env.dbPath);
  runMigrations(db);
  const { questions } = loadAndValidateQuestionBank();
  seedQuestionsIntoDb(db, questions);
}

const emailAdapter = createEmailAdapter(env.emailAdapter);
let io = null;
const app = createApp({ db, supabase, emailAdapter, getIo: () => io });
const httpServer = http.createServer(app);
io = attachSocketIO(httpServer);

if (!process.env.VERCEL) {
  if (db) {
    const { processExpiredAssignments } = await import('./services/competitionService.js');
    setInterval(() => {
      processExpiredAssignments(db, { io });
    }, 500);
  }

  httpServer.listen(env.port, () => {
    console.log(`[HACK-ARENA] Server listening on http://localhost:${env.port} (${env.nodeEnv})`);
  });
}

export default app;
