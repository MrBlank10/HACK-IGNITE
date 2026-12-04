import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { createSqliteAdminStore, createSupabaseAdminStore } from '../services/adminStore.js';

const reviewSchema = z.object({
  action: z.enum(['CLEAR_STRIKES', 'DISQUALIFY']),
  reason: z.string().max(200).optional()
});

const eventStatusSchema = z.object({
  status: z.enum(['LOBBY', 'RUNNING', 'PAUSED', 'ENDED'])
});

export function createAdminRouter({ db = null, supabase = null }) {
  const router = Router();
  const store = supabase ? createSupabaseAdminStore(supabase) : createSqliteAdminStore(db);

  router.use(requireAuth, requireRole('ADMIN'));

  router.get('/status', async (req, res, next) => {
    try {
      const event = await store.ensureEvent();
      const participants = await store.getParticipants();
      const incidents = await store.getIncidents();
      return res.status(200).json({
        status: 'OK',
        eventStatus: event.status,
        admin: { id: req.auth.sub, email: req.auth.email },
        metrics: {
          users: participants.length,
          events: 1,
          incidents: incidents.length
        }
      });
    } catch (err) {
      return next(err);
    }
  });

  router.get('/dashboard', async (req, res, next) => {
    try {
      const event = await store.ensureEvent();
      const [participants, incidents] = await Promise.all([
        store.getParticipants(),
        store.getIncidents()
      ]);
      return res.status(200).json({
        eventId: event.id,
        eventStatus: event.status,
        participants,
        incidents
      });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/event/status', async (req, res, next) => {
    try {
      const parsed = eventStatusSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues[0].message });
      }
      const updated = await store.setEventStatus(parsed.data.status);
      return res.status(200).json({ eventStatus: updated.status });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/event/reset', async (req, res, next) => {
    try {
      const updated = await store.clearHistory();
      const participants = await store.getParticipants();
      return res.status(200).json({
        eventStatus: updated.status,
        participants,
        incidents: []
      });
    } catch (err) {
      return next(err);
    }
  });

  router.get('/incidents', async (req, res, next) => {
    try {
      const event = await store.ensureEvent();
      const incidents = await store.getIncidents();
      return res.status(200).json({ eventId: event.id, incidents });
    } catch (err) {
      return next(err);
    }
  });

  router.get('/participants', async (req, res, next) => {
    try {
      const event = await store.ensureEvent();
      const participants = await store.getParticipants();
      return res.status(200).json({ eventId: event.id, participants });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/participants/:userId/review', async (req, res, next) => {
    try {
      const parsed = reviewSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues[0].message });
      }
      await store.reviewParticipant(req.params.userId, parsed.data.action, parsed.data.reason);
      const participants = await store.getParticipants();
      return res.status(200).json({ participants });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
