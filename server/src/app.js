import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { createAuthRateLimiters } from './middleware/rateLimiters.js';
import { createAuthRouter } from './routes/authRoutes.js';
import { createAdminRouter } from './routes/adminRoutes.js';
import { createArenaRouter } from './routes/arenaRoutes.js';

export function createApp({ db = null, supabase = null, emailAdapter, rateLimitOptions, getIo } = {}) {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin: env.clientOrigin,
      credentials: true
    })
  );
  app.use(express.json({ limit: '64kb' }));
  app.use(cookieParser());

  const rateLimiters = createAuthRateLimiters(rateLimitOptions);

  app.get('/api/v1/health', (req, res) => {
    res.status(200).json({ status: 'OK', service: 'hack-arena-server' });
  });

  app.use('/api/v1/auth', createAuthRouter({ db, supabase, emailAdapter, rateLimiters }));
  app.use('/api/v1/admin', createAdminRouter({ db, supabase, getIo }));
  app.use('/api/v1/arena', createArenaRouter({ db, supabase, getIo }));

  // Centralized error handler (never leak stack traces or secrets)
  app.use((err, req, res, next) => {
    if (env.nodeEnv !== 'test') {
      console.error('[SERVER ERROR]', err.message);
    }
    res.status(err.status || 500).json({ error: 'Internal server error' });
  });

  return app;
}
