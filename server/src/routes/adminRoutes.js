import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { ensureDefaultEvent } from '../services/assignmentService.js';
import {
  getAdminIncidents,
  getAdminParticipants,
  reviewParticipantStrikes
} from '../services/antiCheatService.js';

const reviewSchema = z.object({
  action: z.enum(['CLEAR_STRIKES', 'DISQUALIFY']),
  reason: z.string().max(200).optional()
});

export function createAdminRouter({ db, getIo = () => null }) {
  const router = Router();

  router.use(requireAuth, requireRole('ADMIN'));

  router.get('/status', (req, res) => {
    const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
    const eventCount = db.prepare('SELECT COUNT(*) AS count FROM events').get().count;
    const incidentCount = db.prepare('SELECT COUNT(*) AS count FROM security_incidents').get().count;

    return res.status(200).json({
      status: 'OK',
      admin: {
        id: req.auth.sub,
        email: req.auth.email
      },
      metrics: {
        users: userCount,
        events: eventCount,
        incidents: incidentCount
      }
    });
  });

  router.get('/incidents', (req, res) => {
    const event = ensureDefaultEvent(db);
    return res.status(200).json({
      eventId: event.id,
      incidents: getAdminIncidents(db, event.id)
    });
  });

  router.get('/participants', (req, res) => {
    const event = ensureDefaultEvent(db);
    return res.status(200).json({
      eventId: event.id,
      participants: getAdminParticipants(db, event.id)
    });
  });

  router.post('/participants/:userId/review', (req, res) => {
    const parsed = reviewSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0].message });
    }

    try {
      const event = ensureDefaultEvent(db);
      const updated = reviewParticipantStrikes(db, {
        eventId: event.id,
        userId: req.params.userId,
        action: parsed.data.action,
        reason: parsed.data.reason,
        io: getIo()
      });
      return res.status(200).json({ participant: updated });
    } catch (err) {
      return res.status(err.status || 500).json({ error: err.message });
    }
  });

  return router;
}
