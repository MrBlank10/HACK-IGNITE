import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function signSessionToken(payload) {
  return jwt.sign(payload, env.sessionSecret, {
    expiresIn: `${env.sessionTtlHours}h`
  });
}

export function verifySessionToken(token) {
  return jwt.verify(token, env.sessionSecret);
}

export function issueSessionCookie(res, payload) {
  const token = signSessionToken(payload);
  res.cookie(env.cookieName, token, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: 'lax',
    maxAge: env.sessionTtlHours * 60 * 60 * 1000,
    path: '/'
  });
  return token;
}

export function clearSessionCookie(res) {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: 'lax',
    path: '/'
  });
}

export function requireAuth(req, res, next) {
  const token = req.cookies?.[env.cookieName];
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const decoded = verifySessionToken(token);
    req.auth = decoded;
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
}

export function requireRole(role) {
  return (req, res, next) => {
    if (!req.auth) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (req.auth.role !== role) {
      return res.status(403).json({ error: 'Forbidden: insufficient permissions' });
    }
    return next();
  };
}
