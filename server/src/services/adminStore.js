const DEFAULT_EVENT_ID = 'evt_hack_arena_main';

export function createSqliteAdminStore(db) {
  return {
    async ensureEvent() {
      let ev = db.prepare('SELECT * FROM events WHERE id = ?').get(DEFAULT_EVENT_ID);
      if (!ev) {
        db.prepare(
          "INSERT INTO events (id, title, status, question_duration_ms, transition_duration_ms) VALUES (?, 'HACK-IGNITE // CARE CODING CHAMPIONSHIP', 'LOBBY', 15000, 2000)"
        ).run(DEFAULT_EVENT_ID);
        ev = db.prepare('SELECT * FROM events WHERE id = ?').get(DEFAULT_EVENT_ID);
      }
      return ev;
    },

    async setEventStatus(status) {
      await this.ensureEvent();
      const now = Date.now();
      db.prepare(`
        UPDATE events
        SET status = ?,
            started_at = CASE WHEN ? = 'RUNNING' AND started_at IS NULL THEN ? ELSE started_at END,
            paused_at = CASE WHEN ? = 'PAUSED' THEN ? ELSE paused_at END,
            ended_at = CASE WHEN ? = 'ENDED' THEN ? ELSE ended_at END
        WHERE id = ?
      `).run(status, status, now, status, now, status, now, DEFAULT_EVENT_ID);
      return this.ensureEvent();
    },

    async getParticipants() {
      return db
        .prepare(`
          SELECT
            u.id AS id,
            u.id AS userId,
            COALESCE(u.nickname, u.email) AS nickname,
            u.email,
            COALESCE(ep.score, 0) AS score,
            COALESCE(ep.strikes, 0) AS strikes,
            COALESCE(ep.is_disqualified, 0) AS isDisqualified,
            COALESCE(ep.status, 'LOBBY') AS status,
            0 AS currentQuestion
          FROM users u
          LEFT JOIN event_participants ep ON ep.user_id = u.id AND ep.event_id = ?
          ORDER BY score DESC, u.created_at ASC
        `)
        .all(DEFAULT_EVENT_ID)
        .map((r) => ({ ...r, isDisqualified: Boolean(r.isDisqualified) }));
    },

    async getIncidents() {
      return db
        .prepare(`
          SELECT
            si.id,
            si.user_id AS userId,
            COALESCE(u.nickname, u.email) AS nickname,
            si.violation_type AS violationType,
            si.strike_number AS strikeNumber,
            si.action_taken AS actionTaken,
            si.created_at AS createdAt
          FROM security_incidents si
          JOIN users u ON u.id = si.user_id
          WHERE si.event_id = ?
          ORDER BY si.created_at DESC
        `)
        .all(DEFAULT_EVENT_ID)
        .map((r) => ({
          ...r,
          questionSeq: r.questionSeq || 1,
          timestamp: new Date(r.createdAt).toLocaleTimeString(),
          clientMetadata: 'Verified Server Incident'
        }));
    },

    async reviewParticipant(userId, action, reason = null) {
      await this.ensureEvent();
      const existing = db
        .prepare('SELECT id FROM event_participants WHERE event_id = ? AND user_id = ?')
        .get(DEFAULT_EVENT_ID, userId);
      if (!existing) {
        db.prepare(
          "INSERT INTO event_participants (id, event_id, user_id, score, strikes, is_disqualified, status) VALUES (?, ?, ?, 0, 0, 0, 'LOBBY')"
        ).run(`ep_${userId}`, DEFAULT_EVENT_ID, userId);
      }

      if (action === 'CLEAR_STRIKES') {
        db.prepare(
          "UPDATE event_participants SET strikes = 0, is_disqualified = 0, disqualified_reason = NULL, status = 'ANSWERING' WHERE event_id = ? AND user_id = ?"
        ).run(DEFAULT_EVENT_ID, userId);
      } else if (action === 'DISQUALIFY') {
        db.prepare(
          "UPDATE event_participants SET strikes = 3, is_disqualified = 1, disqualified_reason = ?, status = 'DISQUALIFIED' WHERE event_id = ? AND user_id = ?"
        ).run(reason || 'Manually disqualified by admin', DEFAULT_EVENT_ID, userId);
      }
    },

    async clearHistory() {
      await this.ensureEvent();
      db.prepare('DELETE FROM security_incidents WHERE event_id = ?').run(DEFAULT_EVENT_ID);
      db.prepare('DELETE FROM attempts WHERE event_id = ?').run(DEFAULT_EVENT_ID);
      db.prepare('DELETE FROM student_question_assignments WHERE event_id = ?').run(DEFAULT_EVENT_ID);
      db.prepare('DELETE FROM event_participants WHERE event_id = ?').run(DEFAULT_EVENT_ID);
      db.prepare('DELETE FROM users').run();
      db.prepare(
        "UPDATE events SET status = 'LOBBY', started_at = NULL, paused_at = NULL, ended_at = NULL WHERE id = ?"
      ).run(DEFAULT_EVENT_ID);
      return this.ensureEvent();
    },

    async getParticipantRecord(userId) {
      await this.ensureEvent();
      return db
        .prepare('SELECT score, strikes, is_disqualified AS isDisqualified, status FROM event_participants WHERE event_id = ? AND user_id = ?')
        .get(DEFAULT_EVENT_ID, userId);
    },

    async recordProgress(userId, { addedPoints = 0, status = 'ANSWERING' }) {
      await this.ensureEvent();
      const existing = db
        .prepare('SELECT id, score, status, is_disqualified FROM event_participants WHERE event_id = ? AND user_id = ?')
        .get(DEFAULT_EVENT_ID, userId);
      if (existing && (existing.status === 'COMPLETED' || existing.is_disqualified)) {
        return;
      }
      if (!existing) {
        db.prepare(
          'INSERT INTO event_participants (id, event_id, user_id, score, strikes, is_disqualified, status) VALUES (?, ?, ?, ?, 0, 0, ?)'
        ).run(`ep_${userId}`, DEFAULT_EVENT_ID, userId, addedPoints, status);
      } else {
        db.prepare(
          'UPDATE event_participants SET score = score + ?, status = ? WHERE event_id = ? AND user_id = ?'
        ).run(addedPoints, status, DEFAULT_EVENT_ID, userId);
      }
    }
  };
}

export function createSupabaseAdminStore(supabase) {
  return {
    async ensureEvent() {
      const { data: existing, error } = await supabase
        .from('events')
        .select('*')
        .eq('id', DEFAULT_EVENT_ID)
        .maybeSingle();
      if (error) throw error;
      if (existing) return existing;

      const { data: created, error: insErr } = await supabase
        .from('events')
        .insert({
          id: DEFAULT_EVENT_ID,
          title: 'HACK-IGNITE // CARE CODING CHAMPIONSHIP',
          status: 'LOBBY',
          question_duration_ms: 15000,
          transition_duration_ms: 2000
        })
        .select('*')
        .single();
      if (insErr) throw insErr;
      return created;
    },

    async setEventStatus(status) {
      const ev = await this.ensureEvent();
      const now = Date.now();
      const patch = { status };
      if (status === 'RUNNING' && !ev.started_at) patch.started_at = now;
      if (status === 'PAUSED') patch.paused_at = now;
      if (status === 'ENDED') patch.ended_at = now;

      const { data, error } = await supabase
        .from('events')
        .update(patch)
        .eq('id', DEFAULT_EVENT_ID)
        .select('*')
        .single();
      if (error) throw error;
      return data;
    },

    async getParticipants() {
      const { data: users, error: uErr } = await supabase
        .from('users')
        .select('id, email, nickname, created_at')
        .order('created_at', { ascending: true });
      if (uErr) throw uErr;

      const { data: eps, error: epErr } = await supabase
        .from('event_participants')
        .select('user_id, score, strikes, is_disqualified, status')
        .eq('event_id', DEFAULT_EVENT_ID);
      if (epErr) throw epErr;

      const epMap = new Map((eps || []).map((e) => [e.user_id, e]));
      return (users || [])
        .map((u) => {
          const ep = epMap.get(u.id);
          return {
            id: u.id,
            userId: u.id,
            nickname: u.nickname || u.email.split('@')[0].toUpperCase(),
            email: u.email,
            score: ep?.score ?? 0,
            strikes: ep?.strikes ?? 0,
            isDisqualified: Boolean(ep?.is_disqualified),
            status: ep?.status || 'LOBBY',
            currentQuestion: 0
          };
        })
        .sort((a, b) => b.score - a.score);
    },

    async getIncidents() {
      const { data, error } = await supabase
        .from('security_incidents')
        .select('id, user_id, violation_type, strike_number, action_taken, created_at')
        .eq('event_id', DEFAULT_EVENT_ID)
        .order('created_at', { ascending: false });
      if (error) throw error;

      const { data: users } = await supabase.from('users').select('id, nickname, email');
      const userMap = new Map((users || []).map((u) => [u.id, u.nickname || u.email]));

      return (data || []).map((inc) => ({
        id: inc.id,
        userId: inc.user_id,
        nickname: userMap.get(inc.user_id) || 'UNKNOWN',
        violationType: inc.violation_type,
        strikeNumber: inc.strike_number,
        actionTaken: inc.action_taken,
        questionSeq: 1,
        timestamp: new Date(Number(inc.created_at)).toLocaleTimeString(),
        clientMetadata: 'Supabase Security Ledger'
      }));
    },

    async reviewParticipant(userId, action, reason = null) {
      await this.ensureEvent();
      const { data: existing } = await supabase
        .from('event_participants')
        .select('id')
        .eq('event_id', DEFAULT_EVENT_ID)
        .eq('user_id', userId)
        .maybeSingle();

      if (!existing) {
        await supabase.from('event_participants').insert({
          event_id: DEFAULT_EVENT_ID,
          user_id: userId,
          score: 0,
          strikes: 0,
          is_disqualified: false,
          status: 'LOBBY'
        });
      }

      if (action === 'CLEAR_STRIKES') {
        const { error } = await supabase
          .from('event_participants')
          .update({
            strikes: 0,
            is_disqualified: false,
            disqualified_reason: null,
            status: 'ANSWERING'
          })
          .eq('event_id', DEFAULT_EVENT_ID)
          .eq('user_id', userId);
        if (error) throw error;
      } else if (action === 'DISQUALIFY') {
        const { error } = await supabase
          .from('event_participants')
          .update({
            strikes: 3,
            is_disqualified: true,
            disqualified_reason: reason || 'Manually disqualified by admin',
            status: 'DISQUALIFIED'
          })
          .eq('event_id', DEFAULT_EVENT_ID)
          .eq('user_id', userId);
        if (error) throw error;
      }
    },

    async clearHistory() {
      await this.ensureEvent();
      await supabase.from('security_incidents').delete().eq('event_id', DEFAULT_EVENT_ID);
      await supabase.from('attempts').delete().eq('event_id', DEFAULT_EVENT_ID);
      await supabase.from('student_question_assignments').delete().eq('event_id', DEFAULT_EVENT_ID);
      await supabase.from('event_participants').delete().eq('event_id', DEFAULT_EVENT_ID);
      await supabase.from('users').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      const { data, error } = await supabase
        .from('events')
        .update({ status: 'LOBBY', started_at: null, paused_at: null, ended_at: null })
        .eq('id', DEFAULT_EVENT_ID)
        .select('*')
        .single();
      if (error) throw error;
      return data;
    },

    async getParticipantRecord(userId) {
      await this.ensureEvent();
      const { data } = await supabase
        .from('event_participants')
        .select('score, strikes, is_disqualified, status')
        .eq('event_id', DEFAULT_EVENT_ID)
        .eq('user_id', userId)
        .maybeSingle();
      return data
        ? { ...data, isDisqualified: Boolean(data.is_disqualified) }
        : null;
    },

    async recordProgress(userId, { addedPoints = 0, status = 'ANSWERING' }) {
      await this.ensureEvent();
      const { data: existing } = await supabase
        .from('event_participants')
        .select('id, score, status, is_disqualified')
        .eq('event_id', DEFAULT_EVENT_ID)
        .eq('user_id', userId)
        .maybeSingle();

      if (existing && (existing.status === 'COMPLETED' || existing.is_disqualified)) {
        return;
      }

      if (!existing) {
        await supabase.from('event_participants').insert({
          event_id: DEFAULT_EVENT_ID,
          user_id: userId,
          score: addedPoints,
          strikes: 0,
          is_disqualified: false,
          status
        });
      } else {
        await supabase
          .from('event_participants')
          .update({ score: (existing.score || 0) + addedPoints, status })
          .eq('event_id', DEFAULT_EVENT_ID)
          .eq('user_id', userId);
      }
    }
  };
}
