package com.thinknova.idea.service.impl;

import com.thinknova.ai.dto.IdeaAnalysisResult;
import com.thinknova.ai.service.AIService;
import com.thinknova.enums.IdeaStatus;
import com.thinknova.exception.ApiException;
import com.thinknova.idea.dto.IdeaAnalysisResponse;
import com.thinknova.idea.entity.IdeaAnalysis;
import com.thinknova.idea.entity.StartupIdea;
import com.thinknova.idea.repository.IdeaAnalysisRepository;
import com.thinknova.idea.repository.StartupIdeaRepository;
import com.thinknova.idea.service.IdeaAnalysisService;
import com.thinknova.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/**
 * Implementation of IdeaAnalysisService managing evaluation and persistence.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class IdeaAnalysisServiceImpl implements IdeaAnalysisService {

    private final StartupIdeaRepository ideaRepository;
    private final IdeaAnalysisRepository analysisRepository;
    private final AIService aiService;

    @Override
    @Transactional
    public IdeaAnalysisResponse analyzeIdea(UUID ideaId, CustomUserDetails currentUser) {
        log.info("Triggering AI analysis for startup idea ID: {} by user: {}", ideaId, currentUser.getUsername());

        StartupIdea idea = validateOwnershipAndAccess(ideaId, currentUser);

        if (idea.getStatus() == IdeaStatus.DRAFT) {
            throw new ApiException("Draft ideas cannot be evaluated by AI. Please submit your idea first.", HttpStatus.BAD_REQUEST);
        }

        IdeaAnalysisResult result = aiService.evaluateIdea(idea);

        IdeaAnalysis analysis = IdeaAnalysis.builder()
                .idea(idea)
                .marketDemandScore(result.getMarketDemandScore())
                .innovationScore(result.getInnovationScore())
                .feasibilityScore(result.getFeasibilityScore())
                .riskLevel(result.getRiskLevel())
                .strengths(result.getStrengths())
                .weaknesses(result.getWeaknesses())
                .targetMarketAnalysis(result.getTargetMarketAnalysis())
                .competitorInsights(result.getCompetitorInsights())
                .differentiationSuggestions(result.getDifferentiationSuggestions())
                .recommendations(result.getRecommendations())
                .summary(result.getSummary())
                .problemValidation(result.getProblemValidation())
                .technicalFeasibilityAnalysis(result.getTechnicalFeasibilityAnalysis())
                .operationalFeasibilityAnalysis(result.getOperationalFeasibilityAnalysis())
                .businessModelInsights(result.getBusinessModelInsights())
                .mvpScopeRecommendations(result.getMvpScopeRecommendations())
                .risksAndAssumptions(result.getRisksAndAssumptions())
                .requiredSkills(result.getRequiredSkills())
                .capabilityGaps(result.getCapabilityGaps())
                .evaluationSource(result.getEvaluationSource())
                .scoreDisclaimer(result.getScoreDisclaimer())
                .build();

        analysis = analysisRepository.save(analysis);
        log.info("Successfully persisted AI analysis report ID: {} for idea ID: {}", analysis.getId(), idea.getId());

        return mapToResponse(analysis);
    }

    @Override
    @Transactional(readOnly = true)
    public IdeaAnalysisResponse getAnalysis(UUID ideaId, CustomUserDetails currentUser) {
        log.info("Fetching existing AI analysis for startup idea ID: {} by user: {}", ideaId, currentUser.getUsername());

        StartupIdea idea = validateOwnershipAndAccess(ideaId, currentUser);

        return analysisRepository.findTopByIdeaIdAndIsDeletedFalseOrderByCreatedAtDesc(idea.getId())
                .map(this::mapToResponse)
                .orElse(null);
    }

    private StartupIdea validateOwnershipAndAccess(UUID ideaId, CustomUserDetails currentUser) {
        StartupIdea idea = ideaRepository.findById(ideaId)
                .orElseThrow(() -> new ApiException("Startup idea not found.", HttpStatus.NOT_FOUND));

        boolean isAdmin = currentUser.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ADMIN"));

        if (!isAdmin && !idea.getStudent().getId().equals(currentUser.getId())) {
            throw new ApiException("You are not authorized to access or analyze this startup idea.", HttpStatus.FORBIDDEN);
        }

        return idea;
    }

    private IdeaAnalysisResponse mapToResponse(IdeaAnalysis entity) {
        return IdeaAnalysisResponse.builder()
                .id(entity.getId())
                .ideaId(entity.getIdea().getId())
                .marketDemandScore(entity.getMarketDemandScore())
                .innovationScore(entity.getInnovationScore())
                .feasibilityScore(entity.getFeasibilityScore())
                .riskLevel(entity.getRiskLevel())
                .strengths(entity.getStrengths())
                .weaknesses(entity.getWeaknesses())
                .targetMarketAnalysis(entity.getTargetMarketAnalysis())
                .competitorInsights(entity.getCompetitorInsights())
                .differentiationSuggestions(entity.getDifferentiationSuggestions())
                .recommendations(entity.getRecommendations())
                .summary(entity.getSummary())
                .problemValidation(entity.getProblemValidation())
                .technicalFeasibilityAnalysis(entity.getTechnicalFeasibilityAnalysis())
                .operationalFeasibilityAnalysis(entity.getOperationalFeasibilityAnalysis())
                .businessModelInsights(entity.getBusinessModelInsights())
                .mvpScopeRecommendations(entity.getMvpScopeRecommendations())
                .risksAndAssumptions(entity.getRisksAndAssumptions())
                .requiredSkills(entity.getRequiredSkills())
                .capabilityGaps(entity.getCapabilityGaps())
                .evaluationSource(entity.getEvaluationSource())
                .scoreDisclaimer(entity.getScoreDisclaimer())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
