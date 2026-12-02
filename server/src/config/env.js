import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const isProd = process.env.NODE_ENV === 'production';

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  port: Number(process.env.PORT || 5000),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
  dbPath: process.env.DB_PATH || path.resolve(__dirname, '../../data/hack_arena.db'),
  sessionSecret:
    process.env.SESSION_SECRET ||
    (isProd ? '' : 'dev_only_ephemeral_session_secret_do_not_use_in_prod'),
  cookieName: process.env.COOKIE_NAME || 'hack_arena_sid',
  sessionTtlHours: Number(process.env.SESSION_TTL_HOURS || 12),
  emailAdapter: process.env.EMAIL_ADAPTER || (isProd ? 'smtp' : 'dev'),
  emailFrom: process.env.EMAIL_FROM || 'noreply@care.ac.in',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || ''
  }
};

if (env.isProd && (!env.sessionSecret || env.sessionSecret.length < 32)) {
  throw new Error('SESSION_SECRET must be set to at least 32 characters in production.');
}
