import http from 'http';
import { env } from './config/env.js';
import { createDatabase } from './db/connection.js';
import { runMigrations } from './db/migrate.js';
import { loadAndValidateQuestionBank, seedQuestionsIntoDb } from './services/questionBankService.js';
import { createEmailAdapter } from './services/emailAdapter.js';
import { createApp } from './app.js';
import { attachSocketIO } from './sockets/index.js';
import { processExpiredAssignments } from './services/competitionService.js';

const db = createDatabase(env.dbPath);
runMigrations(db);
const { questions } = loadAndValidateQuestionBank();
seedQuestionsIntoDb(db, questions);

const emailAdapter = createEmailAdapter(env.emailAdapter);
let io = null;
const app = createApp({ db, emailAdapter, getIo: () => io });
const httpServer = http.createServer(app);
io = attachSocketIO(httpServer);

if (!process.env.VERCEL) {
  // Background sweep for expired active questions
  setInterval(() => {
    processExpiredAssignments(db, { io });
  }, 500);

  httpServer.listen(env.port, () => {
    console.log(`[HACK-ARENA] Server listening on http://localhost:${env.port} (${env.nodeEnv})`);
  });
}

export default app;
