import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

export function createDevEmailAdapter() {
  const sentMessages = [];

  return {
    mode: 'dev',
    sentMessages,
    async sendOtp({ to, otp, expiresMinutes = 5 }) {
      const record = {
        to,
        otp,
        expiresMinutes,
        sentAt: new Date().toISOString()
      };
      sentMessages.push(record);
      if (process.env.NODE_ENV !== 'test') {
        console.log(`[DEV-MAILER] OTP for ${to}: ${otp} (expires in ${expiresMinutes}m)`);
      }
      return { accepted: [to], messageId: `dev-${Date.now()}` };
    }
  };
}

export function createSmtpEmailAdapter(smtpConfig = env.smtp, from = env.emailFrom) {
  if (!smtpConfig.host || !smtpConfig.user || !smtpConfig.pass) {
    throw new Error('SMTP_HOST, SMTP_USER, and SMTP_PASS are required for production email adapter.');
  }

  const transporter = nodemailer.createTransport({
    pool: true,
    maxConnections: 5,
    maxMessages: 100,
    host: smtpConfig.host,
    port: smtpConfig.port,
    secure: smtpConfig.secure,
    auth: {
      user: smtpConfig.user,
      pass: smtpConfig.pass
    }
  });

  return {
    mode: 'smtp',
    async sendOtp({ to, otp, expiresMinutes = 5 }) {
      return transporter.sendMail({
        from,
        to,
        subject: 'HACK-IGNITE // Your Verification OTP',
        text: `Your HACK-IGNITE verification code is: ${otp}\n\nThis code expires in ${expiresMinutes} minutes. Do not share it with anyone.`,
        html: `
          <div style="background:#030503;color:#39FF14;font-family:monospace;padding:24px;border:1px solid #13A347;">
            <h2 style="margin:0 0 12px;">HACK-IGNITE // SECURITY TOKEN</h2>
            <p style="color:#d4d4d8;">Use this 6-digit OTP to verify your @care.ac.in account:</p>
            <div style="font-size:28px;font-weight:bold;letter-spacing:6px;margin:16px 0;color:#39FF14;">${otp}</div>
            <p style="color:#a1a1aa;font-size:12px;">Expires in ${expiresMinutes} minutes.</p>
          </div>
        `
      });
    }
  };
}

export function createEmailAdapter(mode = env.emailAdapter) {
  if (mode === 'smtp') {
    return createSmtpEmailAdapter();
  }
  return createDevEmailAdapter();
}
