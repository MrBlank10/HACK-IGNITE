import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  ensureDefaultEvent,
  getOrCreateStudentAssignment,
  sanitizeAssignmentForClient
} from '../services/assignmentService.js';
import {
  startOrResumeQuestion,
  submitAnswer,
  getLeaderboard
} from '../services/competitionService.js';
import { reportViolation } from '../services/antiCheatService.js';
import { createSqliteAdminStore, createSupabaseAdminStore } from '../services/adminStore.js';

const submitSchema = z.object({
  assignmentId: z.string().min(1, 'assignmentId is required'),
  selectedOptionId: z.enum(['opt_1', 'opt_2', 'opt_3', 'opt_4'])
});

const violationSchema = z.object({
  assignmentId: z.string().min(1).optional(),
  violationType: z.string().min(1).max(64).default('VISIBILITY_HIDDEN'),
  metadata: z.record(z.unknown()).optional()
});

export function createArenaRouter({ db = null, supabase = null, getIo = () => null }) {
  const router = Router();
  const adminStore = supabase ? createSupabaseAdminStore(supabase) : createSqliteAdminStore(db);

  router.use(requireAuth, requireRole('STUDENT'));

  // Poll competition status (LOBBY, RUNNING, PAUSED, ENDED) + participant's own status
  router.get('/status', async (req, res, next) => {
    try {
      const event = await adminStore.ensureEvent();
      const [participants, selfRecord] = await Promise.all([
        adminStore.getParticipants(),
        adminStore.getParticipantRecord(req.auth.sub)
      ]);
      return res.status(200).json({
        eventStatus: event.status,
        onlineCount: participants.length,
        participantStatus: selfRecord?.status || 'LOBBY',
        participantScore: selfRecord?.score ?? 0,
        isDisqualified: Boolean(selfRecord?.isDisqualified)
      });
    } catch (err) {
      return next(err);
    }
  });

  // Get or create the student's persisted 15-question assignment (never exposes answer keys)
  router.get('/assignment', (req, res) => {
    const event = ensureDefaultEvent(db);
    const rows = getOrCreateStudentAssignment(db, {
      eventId: event.id,
      userId: req.auth.sub
    });

    return res.status(200).json({
      eventId: event.id,
      eventStatus: event.status,
      total: rows.length,
      questions: rows.map(sanitizeAssignmentForClient)
    });
  });

  // Start or resume the student's current question with server-authoritative 10s deadline
  router.get('/current-question', (req, res) => {
    try {
      const event = ensureDefaultEvent(db);
      const result = startOrResumeQuestion(db, {
        eventId: event.id,
        userId: req.auth.sub,
        io: getIo()
      });
      return res.status(200).json({
        eventId: event.id,
        eventStatus: event.status,
        ...result
      });
    } catch (err) {
      return res.status(err.status || 500).json({ error: err.message });
    }
  });

  // Submit an answer (server validates deadline, prevents duplicates, scores, and broadcasts leaderboard)
  router.post('/submit', (req, res) => {
    const parsed = submitSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0].message });
    }

    try {
      const event = ensureDefaultEvent(db);
      const result = submitAnswer(db, {
        eventId: event.id,
        userId: req.auth.sub,
        assignmentId: parsed.data.assignmentId,
        selectedOptionId: parsed.data.selectedOptionId,
        io: getIo()
      });
      return res.status(200).json(result);
    } catch (err) {
      return res.status(err.status || 500).json({ error: err.message });
    }
  });

  // Report browser Page Visibility violation (atomically invalidates active question & increments strike)
  router.post('/violation', (req, res) => {
    const parsed = violationSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0].message });
    }

    try {
      const event = ensureDefaultEvent(db);
      const result = reportViolation(db, {
        eventId: event.id,
        userId: req.auth.sub,
        assignmentId: parsed.data.assignmentId || null,
        violationType: parsed.data.violationType,
        metadata: parsed.data.metadata || null,
        io: getIo()
      });
      return res.status(200).json(result);
    } catch (err) {
      return res.status(err.status || 500).json({ error: err.message });
    }
  });

  // Persist student score & status progress to Supabase/SQLite for live Admin & Projector views
  router.post('/progress', async (req, res, next) => {
    try {
      const addedPoints = Math.max(0, Math.min(200, Number(req.body?.addedPoints) || 0));
      const status = req.body?.status === 'COMPLETED' ? 'COMPLETED' : 'ANSWERING';
      await adminStore.recordProgress(req.auth.sub, { addedPoints, status });
      return res.status(200).json({ ok: true });
    } catch (err) {
      return next(err);
    }
  });

  // Live leaderboard endpoint for students (works on both Supabase and SQLite)
  router.get('/leaderboard', async (req, res, next) => {
    try {
      const event = await adminStore.ensureEvent();
      const all = await adminStore.getParticipants();
      const leaderboard = all
        .filter((p) => !p.isDisqualified)
        .sort((a, b) => b.score - a.score)
        .map((p, idx) => ({ ...p, rank: idx + 1 }));
      return res.status(200).json({
        eventId: event.id,
        leaderboard
      });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
