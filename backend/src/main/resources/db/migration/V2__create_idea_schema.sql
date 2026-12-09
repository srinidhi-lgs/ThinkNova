-- V2__create_idea_schema.sql
-- Database: PostgreSQL

CREATE TABLE idea_categories (
    id UUID PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP,
    created_by VARCHAR(255),
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE startup_ideas (
    id UUID PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    short_description VARCHAR(512) NOT NULL,
    problem_statement TEXT NOT NULL,
    proposed_solution TEXT NOT NULL,
    target_audience VARCHAR(255) NOT NULL,
    industry VARCHAR(100) NOT NULL,
    category_id UUID NOT NULL,
    current_stage VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    visibility VARCHAR(50) NOT NULL,
    student_id UUID NOT NULL,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP,
    created_by VARCHAR(255),
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_ideas_category FOREIGN KEY (category_id) REFERENCES idea_categories(id),
    CONSTRAINT fk_ideas_student FOREIGN KEY (student_id) REFERENCES users(id),
    CONSTRAINT uq_student_idea_title UNIQUE (student_id, title)
);

-- Seed Categories
INSERT INTO idea_categories (id, name, created_at, created_by, is_deleted) VALUES
('b2a102c0-84cf-473d-9d41-4770e5b74682', 'EdTech', CURRENT_TIMESTAMP, 'SYSTEM', FALSE),
('c3a102c0-84cf-473d-9d41-4770e5b74683', 'HealthTech', CURRENT_TIMESTAMP, 'SYSTEM', FALSE),
('d4a102c0-84cf-473d-9d41-4770e5b74684', 'FinTech', CURRENT_TIMESTAMP, 'SYSTEM', FALSE),
('e5a102c0-84cf-473d-9d41-4770e5b74685', 'AgriTech', CURRENT_TIMESTAMP, 'SYSTEM', FALSE),
('f6a102c0-84cf-473d-9d41-4770e5b74686', 'AI', CURRENT_TIMESTAMP, 'SYSTEM', FALSE),
('a7a102c0-84cf-473d-9d41-4770e5b74687', 'IoT', CURRENT_TIMESTAMP, 'SYSTEM', FALSE),
('b8a102c0-84cf-473d-9d41-4770e5b74688', 'Cybersecurity', CURRENT_TIMESTAMP, 'SYSTEM', FALSE),
('c9a102c0-84cf-473d-9d41-4770e5b74689', 'E-Commerce', CURRENT_TIMESTAMP, 'SYSTEM', FALSE),
('d0a102c0-84cf-473d-9d41-4770e5b74690', 'SaaS', CURRENT_TIMESTAMP, 'SYSTEM', FALSE);
