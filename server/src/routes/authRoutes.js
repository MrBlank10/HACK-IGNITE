import { Router } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { generateNumericOtp, hashOtp, verifyOtpHash } from '../utils/crypto.js';
import { issueSessionCookie, clearSessionCookie, requireAuth, requireRole } from '../middleware/auth.js';
import { createSqliteAuthStore, createSupabaseAuthStore } from '../services/authStore.js';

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

const adminLoginSchema = z.union([
  z.object({
    pin: z.string().trim().min(1, 'Admin PIN is required')
  }),
  z.object({
    email: z.string().trim().toLowerCase().email('Valid email is required'),
    password: z.string().min(1, 'Password is required')
  })
]);

export function createAuthRouter({ db = null, supabase = null, emailAdapter, rateLimiters }) {
  const router = Router();
  const store = supabase ? createSupabaseAuthStore(supabase) : createSqliteAuthStore(db);

  // 1. Student: Request OTP (@care.ac.in only)
  router.post('/student/request-otp', rateLimiters.otpRequestLimiter, async (req, res, next) => {
    try {
      const parsed = requestOtpSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues[0].message });
      }

      const { email } = parsed.data;
      const otp = generateNumericOtp(6);
      const otpHash = hashOtp(otp);
      const now = Date.now();
      const expiresAt = now + OTP_TTL_MS;

      await store.invalidatePendingOtps(email, now);
      await store.createOtp({
        id: crypto.randomUUID(),
        email,
        otpHash,
        expiresAt,
        now
      });

      await emailAdapter.sendOtp({ to: email, otp, expiresMinutes: 5 });

      return res.status(200).json({
        message: 'Verification OTP sent to your @care.ac.in email',
        expiresInSeconds: 300
      });
    } catch (err) {
      return next(err);
    }
  });

  // 2. Student: Verify OTP & issue session cookie
  router.post('/student/verify-otp', rateLimiters.otpVerifyLimiter, async (req, res, next) => {
    try {
      const parsed = verifyOtpSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues[0].message });
      }

      const { email, otp } = parsed.data;
      const now = Date.now();

      const record = await store.getLatestPendingOtp(email);
      if (!record) {
        return res.status(401).json({ error: 'No active OTP found. Please request a new code.' });
      }

      if (now > Number(record.expires_at)) {
        return res.status(401).json({ error: 'OTP has expired. Please request a new code.' });
      }

      if (record.attempts >= MAX_OTP_ATTEMPTS) {
        return res.status(429).json({ error: 'Maximum verification attempts exceeded. Request a new OTP.' });
      }

      const isValid = verifyOtpHash(otp, record.otp_hash);
      if (!isValid) {
        await store.incrementOtpAttempts(record.id);
        return res.status(401).json({ error: 'Invalid OTP code.' });
      }

      await store.consumeOtp(record.id, now);
      const user = await store.upsertVerifiedStudent(email);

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
    } catch (err) {
      return next(err);
    }
  });

  // 3. Student: Set unique nickname
  router.post('/student/nickname', requireAuth, requireRole('STUDENT'), async (req, res, next) => {
    try {
      const parsed = nicknameSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues[0].message });
      }

      const nickname = parsed.data.nickname.toUpperCase();
      const existing = await store.findUserByNicknameOtherThan(nickname, req.auth.sub);
      if (existing) {
        return res.status(409).json({ error: 'Nickname is already taken. Choose another handle.' });
      }

      const updated = await store.updateNickname(req.auth.sub, nickname);
      return res.status(200).json({
        user: {
          id: updated.id,
          email: updated.email,
          nickname: updated.nickname,
          role: 'STUDENT'
        }
      });
    } catch (err) {
      return next(err);
    }
  });

  // 4. Admin: Login (PIN 2007 or seeded admin credentials; no public registration)
  router.post('/admin/login', rateLimiters.adminLoginLimiter, async (req, res, next) => {
    try {
      const parsed = adminLoginSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues[0].message });
      }

      if ('pin' in parsed.data) {
        const expectedPin = process.env.ADMIN_PIN || '2007';
        if (parsed.data.pin !== expectedPin) {
          return res.status(401).json({ error: 'Invalid admin PIN' });
        }

        issueSessionCookie(res, {
          sub: 'root_admin',
          email: 'admin@care.ac.in',
          role: 'ADMIN'
        });

        return res.status(200).json({
          user: {
            id: 'root_admin',
            email: 'admin@care.ac.in',
            name: 'ROOT_ADMIN',
            role: 'ADMIN'
          }
        });
      }

      const { email, password } = parsed.data;
      const admin = await store.getActiveAdminByEmail(email);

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
    } catch (err) {
      return next(err);
    }
  });

  // 5. Session verification
  router.get('/me', requireAuth, async (req, res, next) => {
    try {
      if (req.auth.role === 'ADMIN') {
        const admin = await store.getActiveAdminById(req.auth.sub);
        if (!admin) return res.status(401).json({ error: 'Session invalid' });
        return res.status(200).json({ user: admin });
      }

      const user = await store.getUserById(req.auth.sub);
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
    } catch (err) {
      return next(err);
    }
  });

  // 6. Logout
  router.post('/logout', (req, res) => {
    clearSessionCookie(res);
    return res.status(200).json({ message: 'Logged out' });
  });

  return router;
}
