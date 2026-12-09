package com.thinknova.idea.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Data Transfer Object for AI Startup Idea Evaluation response.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IdeaAnalysisResponse {
    private UUID id;
    private UUID ideaId;
    private int marketDemandScore;
    private int innovationScore;
    private int feasibilityScore;
    private String riskLevel;
    private List<String> strengths;
    private List<String> weaknesses;
    private String targetMarketAnalysis;
    private List<String> competitorInsights;
    private List<String> differentiationSuggestions;
    private List<String> recommendations;
    private String summary;

    // Detailed Startup Dimensions
    private String problemValidation;
    private String technicalFeasibilityAnalysis;
    private String operationalFeasibilityAnalysis;
    private List<String> businessModelInsights;
    private List<String> mvpScopeRecommendations;
    private List<String> risksAndAssumptions;

    // Mentor Matching Foundations
    private List<String> requiredSkills;
    private List<String> capabilityGaps;

    // Reliability & Source Transparency
    private String evaluationSource;
    private String scoreDisclaimer;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
