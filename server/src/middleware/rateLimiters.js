import rateLimit from 'express-rate-limit';

export function createAuthRateLimiters({
  otpRequestMax = 200,
  otpVerifyMax = 300,
  adminLoginMax = 30,
  windowMs = 15 * 60 * 1000
} = {}) {
  const otpRequestLimiter = rateLimit({
    windowMs,
    max: otpRequestMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many OTP requests. Please wait before trying again.' }
  });

  const otpVerifyLimiter = rateLimit({
    windowMs,
    max: otpVerifyMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many OTP verification attempts. Please request a new code.' }
  });

  const adminLoginLimiter = rateLimit({
    windowMs,
    max: adminLoginMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many admin login attempts. Please try again later.' }
  });

  return {
    otpRequestLimiter,
    otpVerifyLimiter,
    adminLoginLimiter
  };
}
