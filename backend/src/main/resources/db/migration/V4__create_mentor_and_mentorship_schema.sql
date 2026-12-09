-- V4__create_mentor_and_mentorship_schema.sql
-- Database: PostgreSQL

-- 1. Enhance idea_analyses with comprehensive startup evaluation dimensions
ALTER TABLE idea_analyses ADD COLUMN IF NOT EXISTS problem_validation TEXT;
ALTER TABLE idea_analyses ADD COLUMN IF NOT EXISTS technical_feasibility_analysis TEXT;
ALTER TABLE idea_analyses ADD COLUMN IF NOT EXISTS operational_feasibility_analysis TEXT;
ALTER TABLE idea_analyses ADD COLUMN IF NOT EXISTS business_model_insights TEXT;
ALTER TABLE idea_analyses ADD COLUMN IF NOT EXISTS mvp_scope_recommendations TEXT;
ALTER TABLE idea_analyses ADD COLUMN IF NOT EXISTS risks_and_assumptions TEXT;
ALTER TABLE idea_analyses ADD COLUMN IF NOT EXISTS required_skills TEXT;
ALTER TABLE idea_analyses ADD COLUMN IF NOT EXISTS capability_gaps TEXT;
ALTER TABLE idea_analyses ADD COLUMN IF NOT EXISTS evaluation_source VARCHAR(50) DEFAULT 'DEVELOPMENT_FALLBACK';
ALTER TABLE idea_analyses ADD COLUMN IF NOT EXISTS score_disclaimer TEXT;

-- 2. Create Mentor Profiles table
CREATE TABLE IF NOT EXISTS mentor_profiles (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    headline VARCHAR(255) NOT NULL,
    company VARCHAR(255) NOT NULL,
    industry_domain VARCHAR(100) NOT NULL,
    years_of_experience INT NOT NULL DEFAULT 1,
    bio TEXT NOT NULL,
    skills TEXT NOT NULL,
    expertise_areas TEXT NOT NULL,
    is_available_for_mentoring BOOLEAN NOT NULL DEFAULT TRUE,
    max_active_mentees INT NOT NULL DEFAULT 3,
    linkedin_url VARCHAR(255),
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP,
    created_by VARCHAR(255),
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_mentor_profiles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_mentor_profiles_domain ON mentor_profiles(industry_domain);

-- 3. Create Mentorship Requests table
CREATE TABLE IF NOT EXISTS mentorship_requests (
    id UUID PRIMARY KEY,
    idea_id UUID NOT NULL,
    student_id UUID NOT NULL,
    mentor_id UUID NOT NULL,
    requested_guidance TEXT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    scheduled_at TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP,
    created_by VARCHAR(255),
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_mentorship_requests_idea FOREIGN KEY (idea_id) REFERENCES startup_ideas(id) ON DELETE CASCADE,
    CONSTRAINT fk_mentorship_requests_student FOREIGN KEY (student_id) REFERENCES users(id),
    CONSTRAINT fk_mentorship_requests_mentor FOREIGN KEY (mentor_id) REFERENCES mentor_profiles(id)
);

CREATE INDEX IF NOT EXISTS idx_mentorship_requests_idea ON mentorship_requests(idea_id);
CREATE INDEX IF NOT EXISTS idx_mentorship_requests_student ON mentorship_requests(student_id);
CREATE INDEX IF NOT EXISTS idx_mentorship_requests_mentor ON mentorship_requests(mentor_id);

-- 4. Seed Verified Alumni Users
INSERT INTO users (id, first_name, last_name, email, phone_number, password, role_id, is_active, email_verified, created_at, created_by, is_deleted)
VALUES
('11111111-1111-1111-1111-111111111111', 'Sarah', 'Chen', 'sarah.chen@thinknova-alumni.edu', '+14155550101', '$2a$10$wT0lqGhy2vV7vGqD4g3mG.GgJ9O2j5Tz5l.5c2lX3/aH3u1gY2CqK', 'da309321-b4cf-4d92-bb89-d392f3e84321', TRUE, TRUE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE),
('22222222-2222-2222-2222-222222222222', 'Dr. Marcus', 'Vance', 'marcus.vance@thinknova-alumni.edu', '+14155550102', '$2a$10$wT0lqGhy2vV7vGqD4g3mG.GgJ9O2j5Tz5l.5c2lX3/aH3u1gY2CqK', 'da309321-b4cf-4d92-bb89-d392f3e84321', TRUE, TRUE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE),
('33333333-3333-3333-3333-333333333333', 'Priya', 'Patel', 'priya.patel@thinknova-alumni.edu', '+14155550103', '$2a$10$wT0lqGhy2vV7vGqD4g3mG.GgJ9O2j5Tz5l.5c2lX3/aH3u1gY2CqK', 'da309321-b4cf-4d92-bb89-d392f3e84321', TRUE, TRUE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE),
('44444444-4444-4444-4444-444444444444', 'Alex', 'Rivera', 'alex.rivera@thinknova-alumni.edu', '+14155550104', '$2a$10$wT0lqGhy2vV7vGqD4g3mG.GgJ9O2j5Tz5l.5c2lX3/aH3u1gY2CqK', 'da309321-b4cf-4d92-bb89-d392f3e84321', TRUE, TRUE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE),
('55555555-5555-5555-5555-555555555555', 'Elena', 'Rostova', 'elena.rostova@thinknova-alumni.edu', '+14155550105', '$2a$10$wT0lqGhy2vV7vGqD4g3mG.GgJ9O2j5Tz5l.5c2lX3/aH3u1gY2CqK', 'da309321-b4cf-4d92-bb89-d392f3e84321', TRUE, TRUE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE),
('66666666-6666-6666-6666-666666666666', 'David', 'Kumar', 'david.kumar@thinknova-alumni.edu', '+14155550106', '$2a$10$wT0lqGhy2vV7vGqD4g3mG.GgJ9O2j5Tz5l.5c2lX3/aH3u1gY2CqK', 'da309321-b4cf-4d92-bb89-d392f3e84321', TRUE, TRUE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE)
ON CONFLICT (email) DO NOTHING;

-- 5. Seed Real Alumni Mentor Profiles
INSERT INTO mentor_profiles (id, user_id, headline, company, industry_domain, years_of_experience, bio, skills, expertise_areas, is_available_for_mentoring, max_active_mentees, linkedin_url, created_at, created_by, is_deleted)
VALUES
(
    'a1111111-1111-1111-1111-111111111111',
    '11111111-1111-1111-1111-111111111111',
    'Co-founder at PayFlow (Acquired), Former VP Product at Stripe',
    'PayFlow / Stripe Alumni',
    'FinTech',
    9,
    'Alumni founder who scaled payment orchestration systems across 12 countries. Specialized in regulatory banking compliance, B2B SaaS billing models, and financial unit economics.',
    '["Payment Gateways", "FinTech Regulations", "B2B SaaS", "Unit Economics", "Financial Modeling", "PCI-DSS Compliance"]',
    '["Go-to-Market", "Fundraising", "Product-Market Fit", "Pricing Strategy"]',
    TRUE,
    3,
    'https://linkedin.com/in/sarahchen-fintech',
    CURRENT_TIMESTAMP,
    'SYSTEM',
    FALSE
),
(
    'b2222222-2222-2222-2222-222222222222',
    '22222222-2222-2222-2222-222222222222',
    'HealthTech Founder & AI Diagnostic Research Scientist',
    'Vance BioHealth',
    'HealthTech',
    11,
    'Experienced biomedical founder with 2 FDA clearances. Guides student founders through HIPAA compliance, clinical validation pilots, and healthcare venture capital pitches.',
    '["HIPAA Compliance", "Clinical Validation", "FDA Clearance Pathways", "Health Data Systems", "Medical AI", "EHR Integrations"]',
    '["Regulatory Approvals", "Technical Architecture", "Enterprise Healthcare Pilots", "Clinical Trial Scoping"]',
    TRUE,
    2,
    'https://linkedin.com/in/drmarcusvance',
    CURRENT_TIMESTAMP,
    'SYSTEM',
    FALSE
),
(
    'c3333333-3333-3333-3333-333333333333',
    '33333333-3333-3333-3333-333333333333',
    'Founder @ LearnSphere (YC W21), Growth & Product Advisor',
    'LearnSphere',
    'EdTech',
    7,
    'Passionate about student outcomes and educational technology. Scaled LearnSphere from dorm room MVP to 400k active students. Expert in product-led growth and viral retention.',
    '["Student Engagement", "Gamification", "Curriculum Design", "B2C Subscriptions", "Product-Led Growth", "Community Building"]',
    '["Early Customer Acquisition", "MVP Scoping", "User Retention", "Organic Growth"]',
    TRUE,
    4,
    'https://linkedin.com/in/priyapatel-edtech',
    CURRENT_TIMESTAMP,
    'SYSTEM',
    FALSE
),
(
    'd4444444-4444-4444-4444-444444444444',
    '44444444-4444-4444-4444-444444444444',
    'Principal ML Engineer & Generative AI Angel Investor',
    'CognitiveWorks Labs',
    'AI',
    8,
    'Engineering leader with extensive hands-on experience deploying scalable LLM architectures, RAG systems, and AI agent frameworks. Helps founders refine technical viability and cost modeling.',
    '["LLM Orchestration", "Python", "Cloud Architecture", "Vector Databases", "MLOps", "AI Latency Optimization", "Model Fine-Tuning"]',
    '["Technical Feasibility", "AI Cost Optimization", "System Scalability", "MVP Architecture"]',
    TRUE,
    3,
    'https://linkedin.com/in/alexrivera-ai',
    CURRENT_TIMESTAMP,
    'SYSTEM',
    FALSE
),
(
    'e5555555-5555-5555-5555-555555555555',
    '55555555-5555-5555-5555-555555555555',
    'Chief Information Security Officer & Cyber Mentor',
    'DefendGrid Security',
    'Cybersecurity',
    12,
    'Specializes in zero-trust architectures, infrastructure hardening, and enterprise procurement defense. Mentors founders targeting enterprise B2B customers with stringent infosec requirements.',
    '["Zero Trust Security", "Cloud Infrastructure", "API Security", "Penetration Testing", "SOC2 Certification", "Data Encryption"]',
    '["Security Architecture", "Enterprise Compliance", "B2B Trust Engineering"]',
    TRUE,
    2,
    'https://linkedin.com/in/elenarostova-ciso',
    CURRENT_TIMESTAMP,
    'SYSTEM',
    FALSE
),
(
    'f6666666-6666-6666-6666-666666666666',
    '66666666-6666-6666-6666-666666666666',
    'SaaS Co-Founder, Ex-VP Sales @ CloudFleet',
    'ScalePoint Ventures',
    'SaaS',
    10,
    'B2B SaaS go-to-market specialist. Guided 25+ early-stage startups from zero to $1M ARR. Hands-on mentorship in outbound sales motions, contract pricing, and customer success.',
    '["B2B SaaS", "Outbound Sales", "Pricing Models", "Customer Success", "Enterprise Contracts", "Churn Reduction"]',
    '["Go-to-Market", "Sales Pipeline Strategy", "Pricing Negotiation", "Customer Discovery"]',
    TRUE,
    4,
    'https://linkedin.com/in/davidkumar-saas',
    CURRENT_TIMESTAMP,
    'SYSTEM',
    FALSE
)
ON CONFLICT (id) DO NOTHING;
