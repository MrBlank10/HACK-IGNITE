import crypto from 'crypto';

export function createSqliteAuthStore(db) {
  return {
    async invalidatePendingOtps(email, now) {
      db.prepare('UPDATE otp_verifications SET consumed_at = ? WHERE email = ? AND consumed_at IS NULL').run(
        now,
        email
      );
    },

    async createOtp({ id, email, otpHash, expiresAt, now }) {
      db.prepare(`
        INSERT INTO otp_verifications (id, email, otp_hash, expires_at, attempts, created_at)
        VALUES (?, ?, ?, ?, 0, ?)
      `).run(id, email, otpHash, expiresAt, now);
    },

    async getLatestPendingOtp(email) {
      return db
        .prepare(`
          SELECT * FROM otp_verifications
          WHERE email = ? AND consumed_at IS NULL
          ORDER BY created_at DESC
          LIMIT 1
        `)
        .get(email);
    },

    async incrementOtpAttempts(id) {
      db.prepare('UPDATE otp_verifications SET attempts = attempts + 1 WHERE id = ?').run(id);
    },

    async consumeOtp(id, now) {
      db.prepare('UPDATE otp_verifications SET consumed_at = ? WHERE id = ?').run(now, id);
    },

    async upsertVerifiedStudent(email) {
      let user = db.prepare('SELECT id, email, nickname, is_verified FROM users WHERE email = ?').get(email);
      if (!user) {
        const userId = crypto.randomUUID();
        db.prepare('INSERT INTO users (id, email, is_verified) VALUES (?, ?, 1)').run(userId, email);
        user = db.prepare('SELECT id, email, nickname, is_verified FROM users WHERE id = ?').get(userId);
      } else if (!user.is_verified) {
        db.prepare('UPDATE users SET is_verified = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(user.id);
      }
      return user;
    },

    async findUserByNicknameOtherThan(nickname, userId) {
      return db.prepare('SELECT id FROM users WHERE nickname = ? AND id != ?').get(nickname, userId);
    },

    async updateNickname(userId, nickname) {
      db.prepare('UPDATE users SET nickname = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(nickname, userId);
      return db.prepare('SELECT id, email, nickname FROM users WHERE id = ?').get(userId);
    },

    async getUserById(userId) {
      return db.prepare('SELECT id, email, nickname, is_verified FROM users WHERE id = ?').get(userId);
    },

    async getActiveAdminByEmail(email) {
      return db.prepare('SELECT * FROM admins WHERE email = ? AND is_active = 1').get(email);
    },

    async getActiveAdminById(adminId) {
      return db
        .prepare('SELECT id, email, name, role FROM admins WHERE id = ? AND is_active = 1')
        .get(adminId);
    }
  };
}

export function createSupabaseAuthStore(supabase) {
  return {
    async invalidatePendingOtps(email, now) {
      const { error } = await supabase
        .from('otp_verifications')
        .update({ consumed_at: now })
        .eq('email', email)
        .is('consumed_at', null);
      if (error) throw error;
    },

    async createOtp({ id, email, otpHash, expiresAt, now }) {
      const { error } = await supabase.from('otp_verifications').insert({
        id,
        email,
        otp_hash: otpHash,
        expires_at: expiresAt,
        attempts: 0,
        created_at: now
      });
      if (error) throw error;
    },

    async getLatestPendingOtp(email) {
      const { data, error } = await supabase
        .from('otp_verifications')
        .select('*')
        .eq('email', email)
        .is('consumed_at', null)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },

    async incrementOtpAttempts(id) {
      const { data: row } = await supabase
        .from('otp_verifications')
        .select('attempts')
        .eq('id', id)
        .single();
      const { error } = await supabase
        .from('otp_verifications')
        .update({ attempts: (row?.attempts || 0) + 1 })
        .eq('id', id);
      if (error) throw error;
    },

    async consumeOtp(id, now) {
      const { error } = await supabase
        .from('otp_verifications')
        .update({ consumed_at: now })
        .eq('id', id);
      if (error) throw error;
    },

    async upsertVerifiedStudent(email) {
      const { data: existing, error: findErr } = await supabase
        .from('users')
        .select('id, email, nickname, is_verified')
        .eq('email', email)
        .maybeSingle();
      if (findErr) throw findErr;

      if (!existing) {
        const { data: created, error: insErr } = await supabase
          .from('users')
          .insert({ email, is_verified: true })
          .select('id, email, nickname, is_verified')
          .single();
        if (insErr) throw insErr;
        return created;
      }

      if (!existing.is_verified) {
        const { error: updErr } = await supabase
          .from('users')
          .update({ is_verified: true, updated_at: new Date().toISOString() })
          .eq('id', existing.id);
        if (updErr) throw updErr;
      }
      return existing;
    },

    async findUserByNicknameOtherThan(nickname, userId) {
      const { data, error } = await supabase
        .from('users')
        .select('id')
        .eq('nickname', nickname)
        .neq('id', userId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },

    async updateNickname(userId, nickname) {
      const { data, error } = await supabase
        .from('users')
        .update({ nickname, updated_at: new Date().toISOString() })
        .eq('id', userId)
        .select('id, email, nickname')
        .single();
      if (error) throw error;
      return data;
    },

    async getUserById(userId) {
      const { data, error } = await supabase
        .from('users')
        .select('id, email, nickname, is_verified')
        .eq('id', userId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },

    async getActiveAdminByEmail(email) {
      const { data, error } = await supabase
        .from('admins')
        .select('*')
        .eq('email', email)
        .eq('is_active', true)
        .maybeSingle();
      if (error) throw error;
      return data;
    },

    async getActiveAdminById(adminId) {
      const { data, error } = await supabase
        .from('admins')
        .select('id, email, name, role')
        .eq('id', adminId)
        .eq('is_active', true)
        .maybeSingle();
      if (error) throw error;
      return data;
    }
  };
}
