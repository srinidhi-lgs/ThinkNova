package com.thinknova.mentor.service.impl;

import com.thinknova.exception.ApiException;
import com.thinknova.idea.entity.IdeaAnalysis;
import com.thinknova.idea.entity.StartupIdea;
import com.thinknova.idea.repository.IdeaAnalysisRepository;
import com.thinknova.idea.repository.StartupIdeaRepository;
import com.thinknova.mentor.dto.MentorRecommendationResponse;
import com.thinknova.mentor.entity.MentorProfile;
import com.thinknova.mentor.repository.MentorProfileRepository;
import com.thinknova.mentor.service.MentorMatchingService;
import com.thinknova.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

/**
 * Implementation of MentorMatchingService providing explainable mentor recommendations.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class MentorMatchingServiceImpl implements MentorMatchingService {

    private final StartupIdeaRepository ideaRepository;
    private final IdeaAnalysisRepository analysisRepository;
    private final MentorProfileRepository mentorProfileRepository;

    @Override
    @Transactional(readOnly = true)
    public List<MentorRecommendationResponse> getRecommendationsForIdea(
            UUID ideaId, String studentGuidance, CustomUserDetails currentUser) {
        
        StartupIdea idea = ideaRepository.findById(ideaId)
                .orElseThrow(() -> new ApiException("Startup idea not found", HttpStatus.NOT_FOUND));

        // Retrieve latest evaluation for idea, if one has been generated
        Optional<IdeaAnalysis> analysisOpt = analysisRepository
                .findTopByIdeaIdAndIsDeletedFalseOrderByCreatedAtDesc(idea.getId());

        List<MentorProfile> activeMentors = mentorProfileRepository.findAllActiveMentors();

        List<MentorRecommendationResponse> recommendations = new ArrayList<>();

        for (MentorProfile mentor : activeMentors) {
            MatchResult match = evaluateMentorFit(mentor, idea, analysisOpt.orElse(null), studentGuidance);
            // Require a minimum threshold of relevance
            if (match.score >= 35) {
                recommendations.add(buildRecommendation(mentor, match.score, match.reasons, match.guidanceAlignment));
            }
        }

        // Sort descending by calculated match score
        recommendations.sort(Comparator.comparingInt(MentorRecommendationResponse::getMatchScore).reversed());

        return recommendations;
    }

    @Override
    @Transactional(readOnly = true)
    public List<MentorRecommendationResponse> getAllActiveMentors() {
        List<MentorProfile> mentors = mentorProfileRepository.findAllActiveMentors();
        List<MentorRecommendationResponse> result = new ArrayList<>();
        for (MentorProfile mentor : mentors) {
            result.add(buildRecommendation(mentor, 0, List.of("Verified Alumni Mentor profile"), null));
        }
        return result;
    }

    private MatchResult evaluateMentorFit(
            MentorProfile mentor, StartupIdea idea, IdeaAnalysis analysis, String studentGuidance) {
        
        int score = 0;
        List<String> reasons = new ArrayList<>();
        String guidanceAlignment = null;

        String ideaCategory = (idea.getCategory() != null && idea.getCategory().getName() != null)
                ? idea.getCategory().getName().trim().toLowerCase() : "";
        String ideaIndustry = idea.getIndustry() != null ? idea.getIndustry().trim().toLowerCase() : "";
        String mentorDomain = mentor.getIndustryDomain() != null ? mentor.getIndustryDomain().trim().toLowerCase() : "";

        // 1. Domain & Industry Alignment (Max 35 points)
        boolean exactDomainMatch = isExactDomainMatch(mentorDomain, ideaCategory, ideaIndustry);

        if (exactDomainMatch) {
            score += 35;
            reasons.add("Primary Domain Alignment: Specializes in " + mentor.getIndustryDomain() + " startups");
        } else if (isCompatibleDomain(mentorDomain, ideaCategory, ideaIndustry)) {
            score += 20;
            reasons.add("Cross-Sector Relevance: Experience in adjacent vertical (" + mentor.getIndustryDomain() + ")");
        }

        // 2. Skill Overlap with AI-identified required skills or idea text (Max 30 points)
        Set<String> matchedSkills = new HashSet<>();
        List<String> requiredSkills = analysis != null ? analysis.getRequiredSkills() : Collections.emptyList();
        String combinedIdeaText = (idea.getTitle() + " " + idea.getShortDescription() + " " + 
                idea.getProblemStatement() + " " + idea.getProposedSolution()).toLowerCase();
        
        for (String mSkill : mentor.getSkills()) {
            String mSkillLower = mSkill.toLowerCase();
            for (String rSkill : requiredSkills) {
                if (mSkillLower.contains(rSkill.toLowerCase()) || rSkill.toLowerCase().contains(mSkillLower)) {
                    matchedSkills.add(mSkill);
                }
            }
            if (matchedSkills.size() < 3 && combinedIdeaText.contains(mSkillLower)) {
                matchedSkills.add(mSkill);
            }
        }

        if (!matchedSkills.isEmpty()) {
            int skillPoints = Math.min(30, matchedSkills.size() * 10);
            score += skillPoints;
            reasons.add("Key Skill Match: Proficient in " + String.join(", ", matchedSkills));
        }

        // 3. Capability Gap & Weakness Coverage (Max 20 points)
        Set<String> addressedGaps = new HashSet<>();
        List<String> gaps = analysis != null ? analysis.getCapabilityGaps() : Collections.emptyList();
        List<String> weaknesses = analysis != null ? analysis.getWeaknesses() : Collections.emptyList();

        for (String area : mentor.getExpertiseAreas()) {
            String areaLower = area.toLowerCase();
            for (String gap : gaps) {
                if (gap.toLowerCase().contains(areaLower) || areaLower.contains(gap.toLowerCase())) {
                    addressedGaps.add(area);
                }
            }
            for (String w : weaknesses) {
                if (w.toLowerCase().contains(areaLower)) {
                    addressedGaps.add(area);
                }
            }
        }

        if (!addressedGaps.isEmpty()) {
            int gapPoints = Math.min(20, addressedGaps.size() * 10);
            score += gapPoints;
            reasons.add("Covers AI-Identified Gaps: Advisory expertise in " + String.join(", ", addressedGaps));
        }

        // 4. Student Requested Guidance Alignment (Max 15 points)
        if (studentGuidance != null && !studentGuidance.trim().isBlank()) {
            String q = studentGuidance.toLowerCase();
            for (String area : mentor.getExpertiseAreas()) {
                if (q.contains(area.toLowerCase()) || area.toLowerCase().contains(q)) {
                    score += 15;
                    guidanceAlignment = "Direct match for your guidance request on '" + area + "'";
                    reasons.add(guidanceAlignment);
                    break;
                }
            }
            if (guidanceAlignment == null) {
                for (String sk : mentor.getSkills()) {
                    if (q.contains(sk.toLowerCase())) {
                        score += 10;
                        guidanceAlignment = "Direct match for your request involving '" + sk + "'";
                        reasons.add(guidanceAlignment);
                        break;
                    }
                }
            }
        }

        // 5. Seniority and mentoring availability (Max 5 points)
        if (mentor.getYearsOfExperience() >= 5) {
            score += Math.min(5, mentor.getYearsOfExperience() / 2);
            reasons.add("Experienced Founder / Leader (" + mentor.getYearsOfExperience() + "+ years)");
        }

        score = Math.min(98, score);

        return new MatchResult(score, reasons, guidanceAlignment);
    }

    private boolean isExactDomainMatch(String mentorDomain, String ideaCategory, String ideaIndustry) {
        if (mentorDomain == null || mentorDomain.isBlank()) return false;
        String m = mentorDomain.toLowerCase();

        if (!ideaCategory.isBlank()) {
            if (m.contains(ideaCategory) || ideaCategory.contains(m)) return true;
        }

        if (!ideaIndustry.isBlank()) {
            if (m.contains(ideaIndustry) || ideaIndustry.contains(m)) return true;
        }

        // Semantic synonym checking
        Set<String> mTokens = extractDomainTokens(m);
        Set<String> ideaTokens = extractDomainTokens(ideaCategory + " " + ideaIndustry);
        for (String t : ideaTokens) {
            if (mTokens.contains(t)) {
                return true;
            }
        }
        return false;
    }

    private Set<String> extractDomainTokens(String text) {
        Set<String> tokens = new HashSet<>();
        if (text == null) return tokens;
        String clean = text.toLowerCase().replaceAll("[^a-z0-9]", " ");
        for (String part : clean.split("\\s+")) {
            if (part.length() > 2 && !part.equals("and") && !part.equals("the") && !part.equals("for")) {
                tokens.add(part);
            }
        }
        // Domain aliases
        if (clean.contains("ai") || clean.contains("artificial intelligence") || clean.contains("machine learning") || clean.contains("ml")) {
            tokens.add("ai_alias");
        }
        if (clean.contains("web") || clean.contains("full stack") || clean.contains("fullstack") || clean.contains("frontend") || clean.contains("backend")) {
            tokens.add("web_alias");
        }
        if (clean.contains("data") || clean.contains("analytics") || clean.contains("data science")) {
            tokens.add("data_alias");
        }
        if (clean.contains("cloud") || clean.contains("devops") || clean.contains("infrastructure")) {
            tokens.add("cloud_alias");
        }
        if (clean.contains("cyber") || clean.contains("security") || clean.contains("infosec")) {
            tokens.add("security_alias");
        }
        if (clean.contains("business") || clean.contains("entrepreneurship") || clean.contains("startup") || clean.contains("founder")) {
            tokens.add("business_alias");
        }
        return tokens;
    }

    private boolean isCompatibleDomain(String mentorDomain, String ideaCategory, String ideaIndustry) {
        String combined = (ideaCategory + " " + ideaIndustry).toLowerCase();
        String m = mentorDomain.toLowerCase();
        if (m.contains("cloud") && (combined.contains("devops") || combined.contains("infrastructure") || combined.contains("saas") || combined.contains("web"))) return true;
        if (m.contains("web") && (combined.contains("saas") || combined.contains("e-commerce") || combined.contains("cloud"))) return true;
        if (m.contains("data") && (combined.contains("ai") || combined.contains("analytics") || combined.contains("fintech"))) return true;
        if (m.contains("ai") && (combined.contains("data") || combined.contains("health") || combined.contains("edtech") || combined.contains("fintech"))) return true;
        if (m.contains("cybersecurity") && (combined.contains("cloud") || combined.contains("fintech") || combined.contains("saas"))) return true;
        if (m.contains("business") && (combined.contains("saas") || combined.contains("e-commerce") || combined.contains("fintech") || combined.contains("edtech"))) return true;
        return false;
    }

    private MentorRecommendationResponse buildRecommendation(
            MentorProfile mentor, int score, List<String> reasons, String guidanceAlignment) {
        
        String fullName = mentor.getUser() != null ? 
                mentor.getUser().getFirstName() + " " + mentor.getUser().getLastName() : "Alumni Mentor";
        String email = mentor.getUser() != null ? mentor.getUser().getEmail() : "";

        return MentorRecommendationResponse.builder()
                .mentorId(mentor.getId())
                .userId(mentor.getUser() != null ? mentor.getUser().getId() : null)
                .fullName(fullName)
                .email(email)
                .headline(mentor.getHeadline())
                .company(mentor.getCompany())
                .jobTitle(mentor.getJobTitle())
                .degree(mentor.getDegree())
                .graduationYear(mentor.getGraduationYear())
                .verificationStatus(mentor.getVerificationStatus() != null ? mentor.getVerificationStatus().name() : null)
                .industryDomain(mentor.getIndustryDomain())
                .yearsOfExperience(mentor.getYearsOfExperience())
                .bio(mentor.getBio())
                .skills(mentor.getSkills())
                .expertiseAreas(mentor.getExpertiseAreas())
                .availableForMentoring(mentor.isAvailableForMentoring())
                .linkedinUrl(mentor.getLinkedinUrl())
                .matchScore(score)
                .matchReasons(reasons)
                .requestedGuidanceAlignment(guidanceAlignment)
                .build();
    }

    private static class MatchResult {
        final int score;
        final List<String> reasons;
        final String guidanceAlignment;

        MatchResult(int score, List<String> reasons, String guidanceAlignment) {
            this.score = score;
            this.reasons = reasons;
            this.guidanceAlignment = guidanceAlignment;
        }
    }
}
