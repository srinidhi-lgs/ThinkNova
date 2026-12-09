package com.thinknova.ai.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.thinknova.ai.dto.IdeaAnalysisResult;
import com.thinknova.ai.service.AIService;
import com.thinknova.idea.entity.StartupIdea;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Implementation of AIService supporting Google Gemini API with seamless development fallback.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AIServiceImpl implements AIService {

    private final ObjectMapper objectMapper;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${app.ai.gemini.api-key:${GEMINI_API_KEY:}}")
    private String geminiApiKey;

    @Override
    public IdeaAnalysisResult evaluateIdea(StartupIdea idea) {
        if (geminiApiKey != null && !geminiApiKey.trim().isEmpty()) {
            try {
                log.info("Evaluating startup idea '{}' using Google Gemini API...", idea.getTitle());
                IdeaAnalysisResult result = evaluateWithGemini(idea);
                result.setEvaluationSource("GEMINI_API");
                if (result.getScoreDisclaimer() == null || result.getScoreDisclaimer().isBlank()) {
                    result.setScoreDisclaimer("Scores are preliminary estimates based on available submitted information, not verified market research.");
                }
                return result;
            } catch (Exception e) {
                log.warn("Gemini API call failed or timed out. Falling back to development evaluation engine. Error: {}", e.getMessage());
            }
        } else {
            log.info("Gemini API key is not configured. Utilizing development evaluation engine for startup idea '{}'", idea.getTitle());
        }

        return generateDevelopmentFallback(idea);
    }

    private IdeaAnalysisResult evaluateWithGemini(StartupIdea idea) throws Exception {
        String prompt = buildPrompt(idea);
        String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + geminiApiKey.trim();

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(Map.of("text", prompt)))
                ),
                "generationConfig", Map.of(
                        "response_mime_type", "application/json"
                )
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);
        if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
            JsonNode root = objectMapper.readTree(response.getBody());
            JsonNode candidates = root.path("candidates");
            if (candidates.isArray() && !candidates.isEmpty()) {
                String rawJson = candidates.get(0).path("content").path("parts").get(0).path("text").asText();
                return objectMapper.readValue(rawJson, IdeaAnalysisResult.class);
            }
        }

        throw new IllegalStateException("Invalid or empty response from Gemini API");
    }

    private String buildPrompt(StartupIdea idea) {
        return """
            You are a seasoned startup incubator director and venture analyst at ThinkNova.
            Evaluate the following student startup idea submission thoroughly and constructively.
            
            Startup Details:
            - Title: %s
            - Category: %s
            - Target Industry: %s
            - Current Stage: %s
            - Target Audience: %s
            - Concept Summary: %s
            - Problem Statement: %s
            - Proposed Solution: %s
            
            IMPORTANT CONSTRAINTS:
            1. Return structured, valid JSON matching the exact schema below.
            2. Scores (0 to 100) must be estimates based strictly on the available submission info, NOT claimed verified market research.
            3. Do NOT invent fake competitor metrics, exact market valuations, or guaranteed success percentages.
            4. Clearly identify unverified assumptions, potential capability gaps, and recommend empirical validation steps where evidence is missing.
            5. Highlight required technical and business skills and capability gaps so suitable alumni mentors can be matched.
            
            Respond ONLY with a valid JSON object matching this schema:
            {
              "marketDemandScore": <integer between 0 and 100>,
              "innovationScore": <integer between 0 and 100>,
              "feasibilityScore": <integer between 0 and 100>,
              "riskLevel": "<LOW, MEDIUM, or HIGH>",
              "summary": "<holistic 3-4 sentence incubator executive summary and viability perspective>",
              "problemValidation": "<in-depth analysis of problem importance, urgency, and core customer value>",
              "targetMarketAnalysis": "<assessment of target demographic, market opportunity, and adoption dynamics>",
              "technicalFeasibilityAnalysis": "<analysis of technical architecture complexity, stack feasibility, and engineering hurdles>",
              "operationalFeasibilityAnalysis": "<operational requirements, regulatory/compliance aspects, and delivery barriers>",
              "businessModelInsights": ["<revenue stream 1>", "<pricing model 2>", "<unit economics factor 3>"],
              "mvpScopeRecommendations": ["<critical MVP feature 1>", "<scope reduction recommendation 2>", "<early milestone 3>"],
              "strengths": ["<strength 1>", "<strength 2>", "<strength 3>", "<strength 4>"],
              "weaknesses": ["<area to improve 1>", "<area to improve 2>", "<area to improve 3>"],
              "differentiationSuggestions": ["<differentiation angle 1>", "<differentiation angle 2>"],
              "competitorInsights": ["<competitor landscape dynamic 1>", "<validation step for competitive moat 2>"],
              "risksAndAssumptions": ["<key assumption requiring validation 1>", "<execution risk 2>", "<missing data point 3>"],
              "recommendations": ["<actionable validation step 1>", "<customer discovery interview milestone 2>", "<technical prototyping step 3>", "<go-to-market recommendation 4>"],
              "requiredSkills": ["<technical/business skill 1>", "<skill 2>", "<skill 3>", "<skill 4>"],
              "capabilityGaps": ["<gap 1 suitable for mentor guidance>", "<gap 2 suitable for mentor guidance>"],
              "scoreDisclaimer": "Scores are preliminary estimates based on available submitted information, not verified market research."
            }
            """.formatted(
                idea.getTitle(),
                idea.getCategory() != null ? idea.getCategory().getName() : "Technology",
                idea.getIndustry(),
                idea.getCurrentStage(),
                idea.getTargetAudience(),
                idea.getShortDescription(),
                idea.getProblemStatement(),
                idea.getProposedSolution()
        );
    }

    /**
     * Development fallback evaluation engine generating contextual, realistic analysis
     * based on idea domain, stage, and description characteristics.
     */
    private IdeaAnalysisResult generateDevelopmentFallback(StartupIdea idea) {
        String category = idea.getCategory() != null ? idea.getCategory().getName() : "Technology";
        String stage = idea.getCurrentStage() != null ? idea.getCurrentStage().name() : "IDEA";
        String industry = idea.getIndustry() != null ? idea.getIndustry() : "Technology";
        String audience = idea.getTargetAudience() != null ? idea.getTargetAudience() : "Target users";

        // Score heuristics based on stage maturity and domain dynamics
        int baseDemand = switch (category) {
            case "FinTech", "AI", "HealthTech" -> 85;
            case "EdTech", "SaaS", "E-Commerce" -> 80;
            case "AgriTech", "Cybersecurity" -> 78;
            default -> 75;
        };

        int baseFeasibility = switch (stage) {
            case "MVP", "PROTOTYPE" -> 88;
            case "VALIDATION" -> 82;
            case "RESEARCH" -> 76;
            default -> 70;
        };

        int baseInnovation = switch (category) {
            case "AI", "IoT", "Cybersecurity" -> 86;
            case "HealthTech", "FinTech" -> 81;
            default -> 74;
        };

        // Deterministic score jitter based on title hash code
        int hash = Math.abs(idea.getTitle().hashCode());
        int marketDemandScore = Math.min(95, Math.max(55, baseDemand + (hash % 11) - 5));
        int innovationScore = Math.min(96, Math.max(50, baseInnovation + ((hash / 3) % 13) - 6));
        int feasibilityScore = Math.min(92, Math.max(52, baseFeasibility + ((hash / 7) % 11) - 4));

        String riskLevel = (feasibilityScore > 80 && marketDemandScore > 75) ? "LOW" :
                (feasibilityScore < 65 || innovationScore < 60) ? "HIGH" : "MEDIUM";

        String summary = "The startup concept '" + idea.getTitle() + "' presents a clear value hypothesis in " + industry +
                ". Targeting " + audience + " provides a concentrated starting base. The primary focus should be rapid customer validation and early prototype testing before scaling infrastructure.";

        String problemValidation = "Addresses an acute, observable problem for " + audience +
                " in the " + category + " vertical. Customer value proposition is evident, but customer willingness-to-pay and switching costs require immediate empirical validation.";

        String targetMarketAnalysis = "The addressable demographic within " + industry +
                " shows strong demand for modernized solutions. Early traction should focus on high-intent cohorts among " + audience +
                " before expanding to broader enterprise segments.";

        String technicalFeasibilityAnalysis = "Standard implementation is feasible with modern cloud technologies and established frameworks. Core technical complexity centers around scalable data integration, low-latency performance, and API reliability.";

        String operationalFeasibilityAnalysis = "Operational viability relies on efficient onboarding and maintaining responsive customer support. Low regulatory friction in early stages, though data privacy and security best practices must be established early.";

        List<String> businessModelInsights = List.of(
                "Subscription (B2B SaaS / Tiered Pro) based on volume or active user seats.",
                "Usage-based pricing for advanced features or heavy transaction volume.",
                "Freemium tier to accelerate bottom-up user acquisition and network density."
        );

        List<String> mvpScopeRecommendations = List.of(
                "Prioritize the core workflow that solves the single most critical pain point first.",
                "Defer non-essential secondary features (e.g. multi-tenant integrations, custom themes) to post-launch.",
                "Establish clear telemetry and conversion funnel tracking from day one."
        );

        List<String> strengths = List.of(
                "Addresses a well-defined pain point for " + audience + " with direct utility.",
                "High alignment with contemporary digital transformation trends in " + industry + ".",
                "Manageable MVP scope allows rapid iterations with modest initial capital expenditure.",
                "Clear potential to expand value through compounding domain data over time."
        );

        List<String> weaknesses = List.of(
                "Customer acquisition costs (CAC) may be volatile without a dedicated organic growth engine.",
                "Defensibility against well-capitalized incumbents requires proprietary workflows or data flywheels.",
                "User retention models are unproven until live product usage metrics are gathered."
        );

        List<String> differentiationSuggestions = List.of(
                "Focus on workflow-native automation rather than manual dashboard interaction.",
                "Offer transparent, frictionless setup that shows measurable ROI in the initial test session."
        );

        List<String> competitorInsights = List.of(
                "Incumbents in " + industry + " offer broad feature suites but lack tailored workflows for " + audience + ".",
                "Validation Step: Conduct mystery shopping or competitor workflow testing to catalog pricing and usability gaps."
        );

        List<String> risksAndAssumptions = List.of(
                "Assumption: Target users are actively searching for an alternative to current ad-hoc workarounds.",
                "Assumption: Stated problem urgency translates directly to budget allocation or subscription commitment.",
                "Risk: Extended development cycles could delay time-to-market during competitive shifts."
        );

        List<String> recommendations = List.of(
                "Conduct 15-20 structured discovery interviews with real " + audience + " members to test value perception.",
                "Build an interactive Figma prototype to validate user experience and workflow simplicity.",
                "Define quantifiable MVP KPIs: Activation rate, Weekly Active Users, and Referral Net Promoter Score.",
                "Engage with ThinkNova alumni mentors to refine go-to-market distribution and positioning."
        );

        List<String> requiredSkills = switch (category) {
            case "FinTech" -> List.of("Payment Gateways", "FinTech Regulations", "B2B SaaS", "Unit Economics");
            case "HealthTech" -> List.of("HIPAA Compliance", "Clinical Validation", "Health Data Systems", "Medical AI");
            case "EdTech" -> List.of("Student Engagement", "Gamification", "Curriculum Design", "Product-Led Growth");
            case "Cybersecurity" -> List.of("Zero Trust Security", "Cloud Infrastructure", "API Security", "Penetration Testing");
            case "AI" -> List.of("LLM Orchestration", "Cloud Architecture", "Vector Databases", "MLOps");
            default -> List.of("Full-Stack Architecture", "Product-Market Fit", "Customer Discovery", "B2B Sales");
        };

        List<String> capabilityGaps = List.of(
                "Go-to-market strategy and early B2B/B2C distribution channel economics.",
                "Technical architecture optimization for scalability and cost efficiency."
        );

        return IdeaAnalysisResult.builder()
                .marketDemandScore(marketDemandScore)
                .innovationScore(innovationScore)
                .feasibilityScore(feasibilityScore)
                .riskLevel(riskLevel)
                .summary(summary)
                .problemValidation(problemValidation)
                .targetMarketAnalysis(targetMarketAnalysis)
                .technicalFeasibilityAnalysis(technicalFeasibilityAnalysis)
                .operationalFeasibilityAnalysis(operationalFeasibilityAnalysis)
                .businessModelInsights(businessModelInsights)
                .mvpScopeRecommendations(mvpScopeRecommendations)
                .strengths(strengths)
                .weaknesses(weaknesses)
                .differentiationSuggestions(differentiationSuggestions)
                .competitorInsights(competitorInsights)
                .risksAndAssumptions(risksAndAssumptions)
                .recommendations(recommendations)
                .requiredSkills(requiredSkills)
                .capabilityGaps(capabilityGaps)
                .evaluationSource("DEVELOPMENT_FALLBACK")
                .scoreDisclaimer("Scores are preliminary estimates based on available submitted information, not verified market research.")
                .build();
    }
}
