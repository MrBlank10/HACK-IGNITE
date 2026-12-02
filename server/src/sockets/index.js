import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { verifySessionToken } from '../middleware/auth.js';

function parseCookies(cookieHeader = '') {
  return Object.fromEntries(
    cookieHeader
      .split(';')
      .map((c) => c.trim())
      .filter(Boolean)
      .map((c) => {
        const idx = c.indexOf('=');
        return idx === -1 ? [c, ''] : [c.slice(0, idx), decodeURIComponent(c.slice(idx + 1))];
      })
  );
}

function socketAuthMiddleware(requiredRole = null) {
  return (socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake.headers.cookie);
      const token = cookies[env.cookieName];
      if (!token) {
        return next(new Error('Authentication required'));
      }
      const decoded = verifySessionToken(token);
      if (requiredRole && decoded.role !== requiredRole) {
        return next(new Error('Forbidden'));
      }
      socket.auth = decoded;
      return next();
    } catch {
      return next(new Error('Invalid or expired session'));
    }
  };
}

export function attachSocketIO(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: env.clientOrigin,
      credentials: true
    }
  });

  const arenaNs = io.of('/arena');
  arenaNs.use(socketAuthMiddleware('STUDENT'));
  arenaNs.on('connection', (socket) => {
    socket.emit('arena:connected', { userId: socket.auth.sub });
  });

  const adminNs = io.of('/admin');
  adminNs.use(socketAuthMiddleware('ADMIN'));
  adminNs.on('connection', (socket) => {
    socket.emit('admin:connected', { adminId: socket.auth.sub });
  });

  const projectorNs = io.of('/projector');
  projectorNs.on('connection', (socket) => {
    socket.emit('projector:connected', { status: 'READY' });
  });

  return io;
}
