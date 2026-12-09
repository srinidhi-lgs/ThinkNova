package com.thinknova.idea.entity;

import com.thinknova.common.BaseEntity;
import com.thinknova.common.converter.StringListJsonConverter;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.SQLRestriction;

import java.util.ArrayList;
import java.util.List;

/**
 * Entity representing an AI Startup Idea Evaluation report.
 */
@Entity
@Table(name = "idea_analyses")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@SQLRestriction("is_deleted = false")
public class IdeaAnalysis extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idea_id", nullable = false)
    private StartupIdea idea;

    @Column(name = "market_demand_score", nullable = false)
    private int marketDemandScore;

    @Column(name = "innovation_score", nullable = false)
    private int innovationScore;

    @Column(name = "feasibility_score", nullable = false)
    private int feasibilityScore;

    @Column(name = "risk_level", nullable = false, length = 20)
    private String riskLevel;

    @Convert(converter = StringListJsonConverter.class)
    @Column(name = "strengths", nullable = false, columnDefinition = "TEXT")
    @Builder.Default
    private List<String> strengths = new ArrayList<>();

    @Convert(converter = StringListJsonConverter.class)
    @Column(name = "weaknesses", nullable = false, columnDefinition = "TEXT")
    @Builder.Default
    private List<String> weaknesses = new ArrayList<>();

    @Column(name = "target_market_analysis", columnDefinition = "TEXT")
    private String targetMarketAnalysis;

    @Convert(converter = StringListJsonConverter.class)
    @Column(name = "competitor_insights", nullable = false, columnDefinition = "TEXT")
    @Builder.Default
    private List<String> competitorInsights = new ArrayList<>();

    @Convert(converter = StringListJsonConverter.class)
    @Column(name = "differentiation_suggestions", columnDefinition = "TEXT")
    @Builder.Default
    private List<String> differentiationSuggestions = new ArrayList<>();

    @Convert(converter = StringListJsonConverter.class)
    @Column(name = "recommendations", nullable = false, columnDefinition = "TEXT")
    @Builder.Default
    private List<String> recommendations = new ArrayList<>();

    @Column(name = "summary", nullable = false, columnDefinition = "TEXT")
    private String summary;

    // Detailed Startup Dimensions
    @Column(name = "problem_validation", columnDefinition = "TEXT")
    private String problemValidation;

    @Column(name = "technical_feasibility_analysis", columnDefinition = "TEXT")
    private String technicalFeasibilityAnalysis;

    @Column(name = "operational_feasibility_analysis", columnDefinition = "TEXT")
    private String operationalFeasibilityAnalysis;

    @Convert(converter = StringListJsonConverter.class)
    @Column(name = "business_model_insights", columnDefinition = "TEXT")
    @Builder.Default
    private List<String> businessModelInsights = new ArrayList<>();

    @Convert(converter = StringListJsonConverter.class)
    @Column(name = "mvp_scope_recommendations", columnDefinition = "TEXT")
    @Builder.Default
    private List<String> mvpScopeRecommendations = new ArrayList<>();

    @Convert(converter = StringListJsonConverter.class)
    @Column(name = "risks_and_assumptions", columnDefinition = "TEXT")
    @Builder.Default
    private List<String> risksAndAssumptions = new ArrayList<>();

    // Mentor Matching Foundations
    @Convert(converter = StringListJsonConverter.class)
    @Column(name = "required_skills", columnDefinition = "TEXT")
    @Builder.Default
    private List<String> requiredSkills = new ArrayList<>();

    @Convert(converter = StringListJsonConverter.class)
    @Column(name = "capability_gaps", columnDefinition = "TEXT")
    @Builder.Default
    private List<String> capabilityGaps = new ArrayList<>();

    // Reliability & Source Transparency
    @Column(name = "evaluation_source", length = 50)
    private String evaluationSource;

    @Column(name = "score_disclaimer", columnDefinition = "TEXT")
    private String scoreDisclaimer;
}
