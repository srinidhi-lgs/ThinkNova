-- V3__create_idea_analysis_schema.sql
-- Database: PostgreSQL

CREATE TABLE idea_analyses (
    id UUID PRIMARY KEY,
    idea_id UUID NOT NULL,
    market_demand_score INT NOT NULL,
    innovation_score INT NOT NULL,
    feasibility_score INT NOT NULL,
    risk_level VARCHAR(20) NOT NULL,
    strengths TEXT NOT NULL,
    weaknesses TEXT NOT NULL,
    target_market_analysis TEXT,
    competitor_insights TEXT NOT NULL,
    differentiation_suggestions TEXT,
    recommendations TEXT NOT NULL,
    summary TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP,
    created_by VARCHAR(255),
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_idea_analyses_idea FOREIGN KEY (idea_id) REFERENCES startup_ideas(id) ON DELETE CASCADE
);

CREATE INDEX idx_idea_analyses_idea_id ON idea_analyses(idea_id);
