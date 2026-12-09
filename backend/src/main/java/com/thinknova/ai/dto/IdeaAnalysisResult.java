package com.thinknova.ai.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Result returned from AI Startup Idea Evaluation.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IdeaAnalysisResult {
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
}
