-- V5__create_mentorship_scheduling_schema.sql
-- Database: PostgreSQL

-- 1. Enhance mentorship_requests with response note and why_recommended tracking
ALTER TABLE mentorship_requests ADD COLUMN IF NOT EXISTS why_recommended TEXT;
ALTER TABLE mentorship_requests ADD COLUMN IF NOT EXISTS response_note TEXT;

-- 2. Create Mentor Availability Slots table
CREATE TABLE IF NOT EXISTS mentor_availability_slots (
    id UUID PRIMARY KEY,
    mentor_id UUID NOT NULL,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    is_booked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP,
    created_by VARCHAR(255),
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_slots_mentor FOREIGN KEY (mentor_id) REFERENCES mentor_profiles(id) ON DELETE CASCADE,
    CONSTRAINT chk_slot_time_order CHECK (end_time > start_time)
);

CREATE INDEX IF NOT EXISTS idx_slots_mentor_time ON mentor_availability_slots(mentor_id, start_time);
CREATE INDEX IF NOT EXISTS idx_slots_unbooked ON mentor_availability_slots(mentor_id, is_booked, start_time);

-- 3. Create Mentorship Sessions table
CREATE TABLE IF NOT EXISTS mentorship_sessions (
    id UUID PRIMARY KEY,
    request_id UUID NOT NULL,
    slot_id UUID,
    mentor_id UUID NOT NULL,
    student_id UUID NOT NULL,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'CONFIRMED',
    meeting_link VARCHAR(512),
    cancellation_reason TEXT,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP,
    created_by VARCHAR(255),
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_sessions_request FOREIGN KEY (request_id) REFERENCES mentorship_requests(id) ON DELETE CASCADE,
    CONSTRAINT fk_sessions_slot FOREIGN KEY (slot_id) REFERENCES mentor_availability_slots(id) ON DELETE SET NULL,
    CONSTRAINT fk_sessions_mentor FOREIGN KEY (mentor_id) REFERENCES mentor_profiles(id),
    CONSTRAINT fk_sessions_student FOREIGN KEY (student_id) REFERENCES users(id),
    CONSTRAINT chk_session_time_order CHECK (end_time > start_time)
);

CREATE INDEX IF NOT EXISTS idx_sessions_mentor ON mentorship_sessions(mentor_id, start_time);
CREATE INDEX IF NOT EXISTS idx_sessions_student ON mentorship_sessions(student_id, start_time);
CREATE INDEX IF NOT EXISTS idx_sessions_request ON mentorship_sessions(request_id);

-- 4. Seed initial upcoming availability slots for seeded alumni mentors
-- Sarah Chen (FinTech) - a1111111-1111-1111-1111-111111111111
INSERT INTO mentor_availability_slots (id, mentor_id, start_time, end_time, is_booked, created_at, created_by, is_deleted)
VALUES
(
    '77777777-1111-1111-1111-111111111111',
    'a1111111-1111-1111-1111-111111111111',
    CURRENT_DATE + INTERVAL '1 day' + INTERVAL '14 hours',
    CURRENT_DATE + INTERVAL '1 day' + INTERVAL '15 hours',
    FALSE,
    CURRENT_TIMESTAMP,
    'SYSTEM',
    FALSE
),
(
    '77777777-1111-1111-1111-111111111112',
    'a1111111-1111-1111-1111-111111111111',
    CURRENT_DATE + INTERVAL '2 days' + INTERVAL '10 hours',
    CURRENT_DATE + INTERVAL '2 days' + INTERVAL '11 hours',
    FALSE,
    CURRENT_TIMESTAMP,
    'SYSTEM',
    FALSE
),
(
    '77777777-1111-1111-1111-111111111113',
    'a1111111-1111-1111-1111-111111111111',
    CURRENT_DATE + INTERVAL '3 days' + INTERVAL '16 hours',
    CURRENT_DATE + INTERVAL '3 days' + INTERVAL '17 hours',
    FALSE,
    CURRENT_TIMESTAMP,
    'SYSTEM',
    FALSE
)
ON CONFLICT (id) DO NOTHING;

-- Alex Rivera (AI) - d4444444-4444-4444-4444-444444444444
INSERT INTO mentor_availability_slots (id, mentor_id, start_time, end_time, is_booked, created_at, created_by, is_deleted)
VALUES
(
    '77777777-2222-2222-2222-222222222221',
    'd4444444-4444-4444-4444-444444444444',
    CURRENT_DATE + INTERVAL '1 day' + INTERVAL '11 hours',
    CURRENT_DATE + INTERVAL '1 day' + INTERVAL '12 hours',
    FALSE,
    CURRENT_TIMESTAMP,
    'SYSTEM',
    FALSE
),
(
    '77777777-2222-2222-2222-222222222222',
    'd4444444-4444-4444-4444-444444444444',
    CURRENT_DATE + INTERVAL '2 days' + INTERVAL '15 hours',
    CURRENT_DATE + INTERVAL '2 days' + INTERVAL '16 hours',
    FALSE,
    CURRENT_TIMESTAMP,
    'SYSTEM',
    FALSE
)
ON CONFLICT (id) DO NOTHING;

-- Priya Patel (EdTech) - c3333333-3333-3333-3333-333333333333
INSERT INTO mentor_availability_slots (id, mentor_id, start_time, end_time, is_booked, created_at, created_by, is_deleted)
VALUES
(
    '77777777-3333-3333-3333-333333333331',
    'c3333333-3333-3333-3333-333333333333',
    CURRENT_DATE + INTERVAL '1 day' + INTERVAL '13 hours',
    CURRENT_DATE + INTERVAL '1 day' + INTERVAL '14 hours',
    FALSE,
    CURRENT_TIMESTAMP,
    'SYSTEM',
    FALSE
)
ON CONFLICT (id) DO NOTHING;
