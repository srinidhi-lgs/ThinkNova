package com.thinknova.mentor.dto;

import com.thinknova.enums.MentorshipRequestStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Response DTO representing an active or completed mentorship request.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MentorshipRequestResponse {
    private UUID id;
    private UUID ideaId;
    private String ideaTitle;
    private UUID studentId;
    private String studentName;
    private UUID mentorId;
    private String mentorName;
    private String mentorHeadline;
    private String mentorCompany;
    private String requestedGuidance;
    private MentorshipRequestStatus status;
    private LocalDateTime scheduledAt;
    private String notes;
    private String whyRecommended;
    private String responseNote;
    private LocalDateTime createdAt;
}
