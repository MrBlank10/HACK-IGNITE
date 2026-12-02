import { Router } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { generateNumericOtp, hashOtp, verifyOtpHash } from '../utils/crypto.js';
import { issueSessionCookie, clearSessionCookie, requireAuth, requireRole } from '../middleware/auth.js';

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_OTP_ATTEMPTS = 5;

const careEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email('Valid email address is required')
  .refine((val) => /^[a-z0-9._%+-]+@care\.ac\.in$/.test(val), {
    message: 'Only email addresses ending exactly in @care.ac.in are permitted'
  });

const requestOtpSchema = z.object({
  email: careEmailSchema
});

const verifyOtpSchema = z.object({
  email: careEmailSchema,
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'OTP must be a 6-digit numeric code')
});

const nicknameSchema = z.object({
  nickname: z
    .string()
    .trim()
    .min(3, 'Nickname must be at least 3 characters')
    .max(20, 'Nickname must be at most 20 characters')
    .regex(/^[A-Za-z0-9_]+$/, 'Nickname can only contain letters, numbers, and underscores')
});

const adminLoginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Valid email is required'),
  password: z.string().min(1, 'Password is required')
});

export function createAuthRouter({ db, emailAdapter, rateLimiters }) {
  const router = Router();

  // 1. Student: Request OTP (@care.ac.in only)
  router.post('/student/request-otp', rateLimiters.otpRequestLimiter, async (req, res) => {
    const parsed = requestOtpSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0].message });
    }

    const { email } = parsed.data;
    const otp = generateNumericOtp(6);
    const otpHash = hashOtp(otp);
    const now = Date.now();
    const expiresAt = now + OTP_TTL_MS;

    // Invalidate any previous unconsumed OTPs for this email
    db.prepare(`
      UPDATE otp_verifications
      SET consumed_at = ?
      WHERE email = ? AND consumed_at IS NULL
    `).run(now, email);

    db.prepare(`
      INSERT INTO otp_verifications (id, email, otp_hash, expires_at, attempts, created_at)
      VALUES (?, ?, ?, ?, 0, ?)
    `).run(crypto.randomUUID(), email, otpHash, expiresAt, now);

    await emailAdapter.sendOtp({ to: email, otp, expiresMinutes: 5 });

    return res.status(200).json({
      message: 'Verification OTP sent to your @care.ac.in email',
      expiresInSeconds: 300
    });
  });

  // 2. Student: Verify OTP & issue session cookie
  router.post('/student/verify-otp', rateLimiters.otpVerifyLimiter, (req, res) => {
    const parsed = verifyOtpSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0].message });
    }

    const { email, otp } = parsed.data;
    const now = Date.now();

    const record = db.prepare(`
      SELECT * FROM otp_verifications
      WHERE email = ? AND consumed_at IS NULL
      ORDER BY created_at DESC
      LIMIT 1
    `).get(email);

    if (!record) {
      return res.status(401).json({ error: 'No active OTP found. Please request a new code.' });
    }

    if (now > record.expires_at) {
      return res.status(401).json({ error: 'OTP has expired. Please request a new code.' });
    }

    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      return res.status(429).json({ error: 'Maximum verification attempts exceeded. Request a new OTP.' });
    }

    const isValid = verifyOtpHash(otp, record.otp_hash);
    if (!isValid) {
      db.prepare('UPDATE otp_verifications SET attempts = attempts + 1 WHERE id = ?').run(record.id);
      return res.status(401).json({ error: 'Invalid OTP code.' });
    }

    // Consume OTP & upsert single student account per college email
    const upsertUser = db.transaction(() => {
      db.prepare('UPDATE otp_verifications SET consumed_at = ? WHERE id = ?').run(now, record.id);

      let user = db.prepare('SELECT id, email, nickname, is_verified FROM users WHERE email = ?').get(email);
      if (!user) {
        const userId = crypto.randomUUID();
        db.prepare(`
          INSERT INTO users (id, email, is_verified)
          VALUES (?, ?, 1)
        `).run(userId, email);
        user = db.prepare('SELECT id, email, nickname, is_verified FROM users WHERE id = ?').get(userId);
      } else if (!user.is_verified) {
        db.prepare('UPDATE users SET is_verified = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(user.id);
      }
      return user;
    });

    const user = upsertUser();

    issueSessionCookie(res, {
      sub: user.id,
      email: user.email,
      role: 'STUDENT'
    });

    return res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        role: 'STUDENT',
        hasNickname: Boolean(user.nickname)
      }
    });
  });

  // 3. Student: Set unique nickname
  router.post('/student/nickname', requireAuth, requireRole('STUDENT'), (req, res) => {
    const parsed = nicknameSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0].message });
    }

    const nickname = parsed.data.nickname.toUpperCase();
    const existing = db
      .prepare('SELECT id FROM users WHERE nickname = ? AND id != ?')
      .get(nickname, req.auth.sub);

    if (existing) {
      return res.status(409).json({ error: 'Nickname is already taken. Choose another handle.' });
    }

    db.prepare('UPDATE users SET nickname = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(
      nickname,
      req.auth.sub
    );

    const updated = db.prepare('SELECT id, email, nickname FROM users WHERE id = ?').get(req.auth.sub);
    return res.status(200).json({
      user: {
        id: updated.id,
        email: updated.email,
        nickname: updated.nickname,
        role: 'STUDENT'
      }
    });
  });

  // 4. Admin: Login (no public registration)
  router.post('/admin/login', rateLimiters.adminLoginLimiter, (req, res) => {
    const parsed = adminLoginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0].message });
    }

    const { email, password } = parsed.data;
    const admin = db.prepare('SELECT * FROM admins WHERE email = ? AND is_active = 1').get(email);

    if (!admin || !bcrypt.compareSync(password, admin.password_hash)) {
      return res.status(401).json({ error: 'Invalid admin credentials' });
    }

    issueSessionCookie(res, {
      sub: admin.id,
      email: admin.email,
      role: 'ADMIN'
    });

    return res.status(200).json({
      user: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: 'ADMIN'
      }
    });
  });

  // 5. Session verification
  router.get('/me', requireAuth, (req, res) => {
    if (req.auth.role === 'ADMIN') {
      const admin = db
        .prepare('SELECT id, email, name, role FROM admins WHERE id = ? AND is_active = 1')
        .get(req.auth.sub);
      if (!admin) return res.status(401).json({ error: 'Session invalid' });
      return res.status(200).json({ user: admin });
    }

    const user = db.prepare('SELECT id, email, nickname, is_verified FROM users WHERE id = ?').get(req.auth.sub);
    if (!user) return res.status(401).json({ error: 'Session invalid' });

    return res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        role: 'STUDENT',
        hasNickname: Boolean(user.nickname)
      }
    });
  });

  // 6. Logout
  router.post('/logout', (req, res) => {
    clearSessionCookie(res);
    return res.status(200).json({ message: 'Logged out' });
  });

  return router;
}
