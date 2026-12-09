-- V6__enhance_alumni_mentor_profiles.sql
-- Database: PostgreSQL

-- 1. Add job_title, graduation details, and verification tracking to mentor_profiles
ALTER TABLE mentor_profiles ADD COLUMN IF NOT EXISTS job_title VARCHAR(255);
ALTER TABLE mentor_profiles ADD COLUMN IF NOT EXISTS graduation_year INT;
ALTER TABLE mentor_profiles ADD COLUMN IF NOT EXISTS degree VARCHAR(100);
ALTER TABLE mentor_profiles ADD COLUMN IF NOT EXISTS verification_status VARCHAR(50) NOT NULL DEFAULT 'PENDING';
ALTER TABLE mentor_profiles ADD COLUMN IF NOT EXISTS verification_notes TEXT;
ALTER TABLE mentor_profiles ADD COLUMN IF NOT EXISTS verified_at TIMESTAMP;
ALTER TABLE mentor_profiles ADD COLUMN IF NOT EXISTS verified_by VARCHAR(255);

CREATE INDEX IF NOT EXISTS idx_mentor_profiles_verification ON mentor_profiles(verification_status);
CREATE UNIQUE INDEX IF NOT EXISTS uq_mentor_profiles_user ON mentor_profiles(user_id) WHERE is_deleted = false;

-- 2. Update existing seeded alumni mentors to VERIFIED and populate their job titles and graduation details
UPDATE mentor_profiles
SET 
    job_title = 'Co-Founder & Former VP Product',
    degree = 'B.S. Management Science & Engineering',
    graduation_year = 2016,
    verification_status = 'VERIFIED',
    verified_at = CURRENT_TIMESTAMP,
    verified_by = 'SYSTEM'
WHERE id = 'a1111111-1111-1111-1111-111111111111';

UPDATE mentor_profiles
SET 
    job_title = 'Founder & Diagnostic Research Scientist',
    degree = 'Ph.D. Biomedical Engineering',
    graduation_year = 2014,
    verification_status = 'VERIFIED',
    verified_at = CURRENT_TIMESTAMP,
    verified_by = 'SYSTEM'
WHERE id = 'b2222222-2222-2222-2222-222222222222';

UPDATE mentor_profiles
SET 
    job_title = 'Founder & Growth Advisor',
    degree = 'B.S. Computer Science & Education',
    graduation_year = 2018,
    verification_status = 'VERIFIED',
    verified_at = CURRENT_TIMESTAMP,
    verified_by = 'SYSTEM'
WHERE id = 'c3333333-3333-3333-3333-333333333333';

UPDATE mentor_profiles
SET 
    job_title = 'Principal ML Engineer & Generative AI Investor',
    degree = 'M.S. Computer Science (AI/ML)',
    graduation_year = 2017,
    verification_status = 'VERIFIED',
    verified_at = CURRENT_TIMESTAMP,
    verified_by = 'SYSTEM'
WHERE id = 'd4444444-4444-4444-4444-444444444444';

UPDATE mentor_profiles
SET 
    job_title = 'Chief Information Security Officer',
    degree = 'B.S. Information Systems & Cybersecurity',
    graduation_year = 2013,
    verification_status = 'VERIFIED',
    verified_at = CURRENT_TIMESTAMP,
    verified_by = 'SYSTEM'
WHERE id = 'e5555555-5555-5555-5555-555555555555';

UPDATE mentor_profiles
SET 
    job_title = 'SaaS Co-Founder & GTM Advisor',
    degree = 'B.A. Economics & Entrepreneurship',
    graduation_year = 2015,
    verification_status = 'VERIFIED',
    verified_at = CURRENT_TIMESTAMP,
    verified_by = 'SYSTEM'
WHERE id = 'f6666666-6666-6666-6666-666666666666';

-- 3. Seed Authorized Incubation Admin User if not exists
INSERT INTO users (id, first_name, last_name, email, phone_number, password, role_id, is_active, email_verified, created_at, created_by, is_deleted)
VALUES
('99999999-9999-9999-9999-999999999999', 'College', 'Admin', 'admin@thinknova.edu', '+14155550000', '$2a$10$wT0lqGhy2vV7vGqD4g3mG.GgJ9O2j5Tz5l.5c2lX3/aH3u1gY2CqK', '9aa102c0-84cf-473d-9d41-4770e5b74681', TRUE, TRUE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE)
ON CONFLICT (email) DO NOTHING;
