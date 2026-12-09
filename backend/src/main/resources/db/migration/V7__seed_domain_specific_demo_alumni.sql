-- V7__seed_domain_specific_demo_alumni.sql
-- Database: PostgreSQL
-- Purpose: Seed domain-specific alumni mentors, demo accounts, categories, and availability slots

-- 1. Ensure Domain Categories exist in idea_categories
INSERT INTO idea_categories (id, name, created_at, created_by, is_deleted) VALUES
('b9a102c0-84cf-473d-9d41-4770e5b74691', 'Web Development', CURRENT_TIMESTAMP, 'SYSTEM', FALSE),
('c0a102c0-84cf-473d-9d41-4770e5b74692', 'Data Science', CURRENT_TIMESTAMP, 'SYSTEM', FALSE),
('d1a102c0-84cf-473d-9d41-4770e5b74693', 'Cloud & DevOps', CURRENT_TIMESTAMP, 'SYSTEM', FALSE),
('e2a102c0-84cf-473d-9d41-4770e5b74694', 'Business & Entrepreneurship', CURRENT_TIMESTAMP, 'SYSTEM', FALSE)
ON CONFLICT (name) DO NOTHING;

-- 2. Seed Dedicated Domain-Specific Demo Alumni Users
-- Standard password hash for 'Password@123': $2a$10$qfu72EDOYHers5bs1WujwO4xn8qItG.NkNI3ZjQTEu6DhqTW3wWhu
-- Role ID for ALUMNI: da309321-b4cf-4d92-bb89-d392f3e84321
-- Role ID for STUDENT: fa249281-a96c-486a-8b89-a292d3f44381

INSERT INTO users (id, first_name, last_name, email, phone_number, password, role_id, is_active, email_verified, created_at, created_by, is_deleted)
VALUES
-- AI / Machine Learning Alumnus
('a1111111-0000-0000-0000-000000000001', 'Alex', 'Rivera', 'alex.ai@thinknova.edu', '+14155550201', '$2a$10$qfu72EDOYHers5bs1WujwO4xn8qItG.NkNI3ZjQTEu6DhqTW3wWhu', 'da309321-b4cf-4d92-bb89-d392f3e84321', TRUE, TRUE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE),

-- Web Development / Full Stack Alumnus
('b2222222-0000-0000-0000-000000000002', 'Liam', 'Zhao', 'liam.webdev@thinknova.edu', '+14155550202', '$2a$10$qfu72EDOYHers5bs1WujwO4xn8qItG.NkNI3ZjQTEu6DhqTW3wWhu', 'da309321-b4cf-4d92-bb89-d392f3e84321', TRUE, TRUE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE),

-- Data Science / Analytics Alumnus
('c3333333-0000-0000-0000-000000000003', 'Maya', 'Lin', 'maya.data@thinknova.edu', '+14155550203', '$2a$10$qfu72EDOYHers5bs1WujwO4xn8qItG.NkNI3ZjQTEu6DhqTW3wWhu', 'da309321-b4cf-4d92-bb89-d392f3e84321', TRUE, TRUE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE),

-- Cybersecurity Alumnus
('d4444444-0000-0000-0000-000000000004', 'Elena', 'Rostova', 'elena.cyber@thinknova.edu', '+14155550204', '$2a$10$qfu72EDOYHers5bs1WujwO4xn8qItG.NkNI3ZjQTEu6DhqTW3wWhu', 'da309321-b4cf-4d92-bb89-d392f3e84321', TRUE, TRUE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE),

-- Cloud / DevOps Alumnus
('e5555555-0000-0000-0000-000000000005', 'Vikram', 'Sharma', 'vikram.cloud@thinknova.edu', '+14155550205', '$2a$10$qfu72EDOYHers5bs1WujwO4xn8qItG.NkNI3ZjQTEu6DhqTW3wWhu', 'da309321-b4cf-4d92-bb89-d392f3e84321', TRUE, TRUE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE),

-- Business / Entrepreneurship Alumnus
('f6666666-0000-0000-0000-000000000006', 'Rachel', 'Morgan', 'rachel.business@thinknova.edu', '+14155550206', '$2a$10$qfu72EDOYHers5bs1WujwO4xn8qItG.NkNI3ZjQTEu6DhqTW3wWhu', 'da309321-b4cf-4d92-bb89-d392f3e84321', TRUE, TRUE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE),

-- Unverified Alumnus for negative / verification testing
('77777777-0000-0000-0000-000000000007', 'Jason', 'Cole', 'jason.unverified@thinknova.edu', '+14155550207', '$2a$10$qfu72EDOYHers5bs1WujwO4xn8qItG.NkNI3ZjQTEu6DhqTW3wWhu', 'da309321-b4cf-4d92-bb89-d392f3e84321', TRUE, TRUE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE),

-- Clean Dedicated Demo Student
('88888888-0000-0000-0000-000000000008', 'Alex', 'Student', 'alex.student@thinknova.edu', '+14155550208', '$2a$10$qfu72EDOYHers5bs1WujwO4xn8qItG.NkNI3ZjQTEu6DhqTW3wWhu', 'fa249281-a96c-486a-8b89-a292d3f44381', TRUE, TRUE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE)
ON CONFLICT (email) DO UPDATE SET 
    password = EXCLUDED.password,
    is_active = TRUE,
    email_verified = TRUE;

-- 3. Seed Realistic Mentor Profiles by Domain
INSERT INTO mentor_profiles (
    id, user_id, headline, company, job_title, graduation_year, degree, 
    verification_status, verified_at, verified_by, industry_domain, 
    years_of_experience, bio, skills, expertise_areas, 
    is_available_for_mentoring, max_active_mentees, linkedin_url, 
    created_at, created_by, is_deleted
) VALUES
-- 1. AI / Machine Learning Mentor
(
    '11111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    'a1111111-0000-0000-0000-000000000001',
    'Principal ML Engineer & Generative AI Angel Investor',
    'CognitiveWorks Labs',
    'Principal ML Engineer',
    2017,
    'M.S. Computer Science (AI/ML)',
    'VERIFIED',
    CURRENT_TIMESTAMP,
    'SYSTEM',
    'AI / Machine Learning',
    8,
    'Engineering leader with extensive hands-on experience deploying scalable LLM architectures, RAG systems, and AI agent frameworks. Helps founders refine technical viability, GPU cost modeling, and production AI pipelines.',
    '["AI / Machine Learning", "LLM Orchestration", "Python", "Vector Databases", "MLOps", "Model Fine-Tuning", "Deep Learning", "TensorFlow", "PyTorch"]',
    '["Technical Feasibility", "AI Cost Optimization", "System Scalability", "MVP Architecture", "AI Ethics"]',
    TRUE,
    4,
    'https://linkedin.com/in/alexrivera-ai',
    CURRENT_TIMESTAMP,
    'SYSTEM',
    FALSE
),
-- 2. Web Development / Full Stack Mentor
(
    '22222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    'b2222222-0000-0000-0000-000000000002',
    'Senior Full Stack Architect & Ex-Tech Lead at Vercel',
    'StackForge Systems',
    'Senior Full Stack Architect',
    2018,
    'B.S. Software Engineering',
    'VERIFIED',
    CURRENT_TIMESTAMP,
    'SYSTEM',
    'Web Development / Full Stack',
    7,
    'Full-stack architect with 7+ years building enterprise React and Node.js microservices. Mentors student founders on modern component architecture, rapid MVP iteration, responsive UI, and clean API design.',
    '["Web Development / Full Stack", "React", "Node.js", "TypeScript", "Next.js", "GraphQL", "PostgreSQL", "Tailwind CSS", "REST APIs", "System Architecture"]',
    '["Full Stack Architecture", "Frontend Performance", "API Design", "MVP Prototyping", "Scalable Web Apps"]',
    TRUE,
    4,
    'https://linkedin.com/in/liamzhao-webdev',
    CURRENT_TIMESTAMP,
    'SYSTEM',
    FALSE
),
-- 3. Data Science / Analytics Mentor
(
    '33333333-cccc-cccc-cccc-cccccccccccc',
    'c3333333-0000-0000-0000-000000000003',
    'Head of Data Science & Predictive Analytics Lead',
    'InsightPulse Analytics',
    'Head of Data Science',
    2016,
    'M.S. Data Science & Business Analytics',
    'VERIFIED',
    CURRENT_TIMESTAMP,
    'SYSTEM',
    'Data Science / Analytics',
    9,
    'Lead data scientist specializing in customer intelligence, predictive analytics, and experimentation frameworks. Helps early-stage startups establish actionable KPI metrics, data governance, and analytics pipelines.',
    '["Data Science / Analytics", "Data Science", "Python", "SQL", "Predictive Modeling", "Pandas", "Tableau", "Statistical Analysis", "A/B Testing", "Data Pipelines"]',
    '["Data-Driven Growth", "Predictive Analytics", "Metrics & KPIs", "Customer Segmentation", "BI Dashboards"]',
    TRUE,
    3,
    'https://linkedin.com/in/mayalin-datascience',
    CURRENT_TIMESTAMP,
    'SYSTEM',
    FALSE
),
-- 4. Cybersecurity Mentor
(
    '44444444-dddd-dddd-dddd-dddddddddddd',
    'd4444444-0000-0000-0000-000000000004',
    'Chief Information Security Officer & Cyber Mentor',
    'DefendGrid Security',
    'Chief Information Security Officer',
    2013,
    'B.S. Information Systems & Cybersecurity',
    'VERIFIED',
    CURRENT_TIMESTAMP,
    'SYSTEM',
    'Cybersecurity',
    12,
    '12+ years specializing in zero-trust architectures, infrastructure hardening, and enterprise procurement defense. Mentors founders targeting enterprise B2B customers with stringent infosec and compliance requirements.',
    '["Cybersecurity", "Zero Trust Security", "Cloud Infrastructure", "API Security", "Penetration Testing", "SOC2 Certification", "Data Encryption"]',
    '["Security Architecture", "Enterprise Compliance", "B2B Trust Engineering", "Threat Modeling", "Audit Readiness"]',
    TRUE,
    3,
    'https://linkedin.com/in/elenarostova-ciso',
    CURRENT_TIMESTAMP,
    'SYSTEM',
    FALSE
),
-- 5. Cloud / DevOps Mentor
(
    '55555555-eeee-eeee-eeee-eeeeeeeeeeee',
    'e5555555-0000-0000-0000-000000000005',
    'Principal Cloud Architect & DevOps Consultant',
    'CloudScale Infrastructure',
    'Principal Cloud Architect',
    2015,
    'B.S. Computer Engineering & Cloud Systems',
    'VERIFIED',
    CURRENT_TIMESTAMP,
    'SYSTEM',
    'Cloud / DevOps',
    9,
    'Cloud infrastructure expert with 9+ years managing multi-region Kubernetes clusters on AWS and GCP. Guides founders through scalable cloud architecture, CI/CD automation, and cloud cost containment.',
    '["Cloud / DevOps", "AWS", "Kubernetes", "Docker", "DevOps", "Terraform", "CI/CD Pipelines", "GCP", "Microservices", "Site Reliability"]',
    '["Cloud Migration", "Kubernetes Orchestration", "Infrastructure as Code", "Cost Optimization", "High Availability"]',
    TRUE,
    4,
    'https://linkedin.com/in/vikramsharma-cloud',
    CURRENT_TIMESTAMP,
    'SYSTEM',
    FALSE
),
-- 6. Business / Entrepreneurship Mentor
(
    '66666666-ffff-ffff-ffff-ffffffffffff',
    'f6666666-0000-0000-0000-000000000006',
    'Serial Founder (2x Exit), SaaS Venture Partner & Incubation Advisor',
    'Apex Venture Studio',
    'Managing Partner & Venture Advisor',
    2014,
    'B.A. Economics & MBA',
    'VERIFIED',
    CURRENT_TIMESTAMP,
    'SYSTEM',
    'Business / Entrepreneurship',
    10,
    'Serial entrepreneur with 2 successful venture-backed tech exits. Mentors early-stage founders on unit economics, investor pitches, customer discovery interviews, and zero-to-one go-to-market strategies.',
    '["Business / Entrepreneurship", "Business Strategy", "Entrepreneurship", "Go-to-Market", "B2B SaaS Sales", "Unit Economics", "Pitch Decks", "Fundraising", "Pricing Strategy"]',
    '["Venture Fundraising", "Customer Discovery", "Business Model Design", "Product-Market Fit", "Investor Relations"]',
    TRUE,
    4,
    'https://linkedin.com/in/rachelmorgan-ventures',
    CURRENT_TIMESTAMP,
    'SYSTEM',
    FALSE
),
-- 7. Unverified Mentor (Jason Cole) - Excluded from active recommendations
(
    '77777777-1111-1111-1111-111111111117',
    '77777777-0000-0000-0000-000000000007',
    'Junior ML Engineer & New Alumni Registrant',
    'NexGen AI Labs',
    'Junior ML Engineer',
    2023,
    'B.S. Artificial Intelligence',
    'PENDING',
    NULL,
    NULL,
    'AI / Machine Learning',
    2,
    'Recent graduate eager to mentor first-year student builders on basic Python and neural network prototypes.',
    '["AI / Machine Learning", "Python", "PyTorch", "Basic NLP"]',
    '["Student Mentoring", "Intro to ML"]',
    TRUE,
    2,
    'https://linkedin.com/in/jasoncole-ai',
    CURRENT_TIMESTAMP,
    'SYSTEM',
    FALSE
)
ON CONFLICT (id) DO UPDATE SET
    headline = EXCLUDED.headline,
    company = EXCLUDED.company,
    job_title = EXCLUDED.job_title,
    industry_domain = EXCLUDED.industry_domain,
    years_of_experience = EXCLUDED.years_of_experience,
    bio = EXCLUDED.bio,
    skills = EXCLUDED.skills,
    expertise_areas = EXCLUDED.expertise_areas,
    verification_status = EXCLUDED.verification_status,
    is_available_for_mentoring = EXCLUDED.is_available_for_mentoring;

-- 4. Seed Future Availability Slots for Demo Mentors (Allows instant demo of booking flow)
INSERT INTO mentor_availability_slots (id, mentor_id, start_time, end_time, is_booked, created_at, created_by, is_deleted)
VALUES
-- Alex Rivera (AI) slots
('a0010001-0000-0000-0000-000000000001', '11111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', CURRENT_TIMESTAMP + INTERVAL '1 day' + INTERVAL '3 hours', CURRENT_TIMESTAMP + INTERVAL '1 day' + INTERVAL '4 hours', FALSE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE),
('a0010002-0000-0000-0000-000000000002', '11111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', CURRENT_TIMESTAMP + INTERVAL '2 days' + INTERVAL '4 hours', CURRENT_TIMESTAMP + INTERVAL '2 days' + INTERVAL '5 hours', FALSE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE),

-- Liam Zhao (Web Dev) slots
('b0020001-0000-0000-0000-000000000001', '22222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb', CURRENT_TIMESTAMP + INTERVAL '1 day' + INTERVAL '2 hours', CURRENT_TIMESTAMP + INTERVAL '1 day' + INTERVAL '3 hours', FALSE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE),
('b0020002-0000-0000-0000-000000000002', '22222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb', CURRENT_TIMESTAMP + INTERVAL '3 days' + INTERVAL '5 hours', CURRENT_TIMESTAMP + INTERVAL '3 days' + INTERVAL '6 hours', FALSE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE),

-- Maya Lin (Data Science) slots
('c0030001-0000-0000-0000-000000000001', '33333333-cccc-cccc-cccc-cccccccccccc', CURRENT_TIMESTAMP + INTERVAL '2 days' + INTERVAL '1 hour', CURRENT_TIMESTAMP + INTERVAL '2 days' + INTERVAL '2 hours', FALSE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE),

-- Elena Rostova (Cybersecurity) slots
('d0040001-0000-0000-0000-000000000001', '44444444-dddd-dddd-dddd-dddddddddddd', CURRENT_TIMESTAMP + INTERVAL '2 days' + INTERVAL '3 hours', CURRENT_TIMESTAMP + INTERVAL '2 days' + INTERVAL '4 hours', FALSE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE),

-- Vikram Sharma (Cloud / DevOps) slots
('e0050001-0000-0000-0000-000000000001', '55555555-eeee-eeee-eeee-eeeeeeeeeeee', CURRENT_TIMESTAMP + INTERVAL '1 day' + INTERVAL '6 hours', CURRENT_TIMESTAMP + INTERVAL '1 day' + INTERVAL '7 hours', FALSE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE),

-- Rachel Morgan (Business) slots
('f0060001-0000-0000-0000-000000000001', '66666666-ffff-ffff-ffff-ffffffffffff', CURRENT_TIMESTAMP + INTERVAL '1 day' + INTERVAL '5 hours', CURRENT_TIMESTAMP + INTERVAL '1 day' + INTERVAL '6 hours', FALSE, CURRENT_TIMESTAMP, 'SYSTEM', FALSE)
ON CONFLICT (id) DO NOTHING;
