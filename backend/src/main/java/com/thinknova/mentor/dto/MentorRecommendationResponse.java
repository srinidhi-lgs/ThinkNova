package com.thinknova.mentor.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

/**
 * DTO representing an explainable mentor recommendation tailored for a startup idea.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MentorRecommendationResponse {
    private UUID mentorId;
    private UUID userId;
    private String fullName;
    private String email;
    private String headline;
    private String company;
    private String jobTitle;
    private String degree;
    private Integer graduationYear;
    private String verificationStatus;
    private String industryDomain;
    private int yearsOfExperience;
    private String bio;
    private List<String> skills;
    private List<String> expertiseAreas;
    private boolean availableForMentoring;
    private String linkedinUrl;

    // Explainable AI & Domain Matching Factors
    private int matchScore;
    private List<String> matchReasons;
    private String requestedGuidanceAlignment;
}
