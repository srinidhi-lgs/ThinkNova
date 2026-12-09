package com.thinknova.mentor.dto;

import com.thinknova.enums.MentorshipRequestStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Detailed incoming request view for the mentor dashboard.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MentorIncomingRequestResponse {

    // Request identifiers & status
    private UUID requestId;
    private UUID mentorId;
    private MentorshipRequestStatus status;
    private LocalDateTime requestedAt;
    private LocalDateTime scheduledAt;
    private String requestedGuidance;
    private String notes;
    private String whyRecommended;
    private String responseNote;

    // Student profile
    private UUID studentId;
    private String studentName;
    private String studentEmail;
    private String studentPhoneNumber;
    private String studentProfileImage;

    // Startup Idea details
    private UUID ideaId;
    private String ideaTitle;
    private String ideaShortDescription;
    private String ideaIndustry;
    private String ideaCategory;
    private String currentStage;

    // AI Evaluation Snapshot
    private Integer marketDemandScore;
    private Integer innovationScore;
    private Integer feasibilityScore;
    private String riskLevel;
    private String aiSummary;
    private List<String> aiRecommendations;
    private List<String> capabilityGaps;
}
