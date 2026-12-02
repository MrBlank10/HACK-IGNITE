-- Migration 002: Server-authoritative timer deadlines and tie-breaker response time

ALTER TABLE student_question_assignments ADD COLUMN deadline_at INTEGER;
ALTER TABLE event_participants ADD COLUMN total_response_time_ms INTEGER NOT NULL DEFAULT 0;
