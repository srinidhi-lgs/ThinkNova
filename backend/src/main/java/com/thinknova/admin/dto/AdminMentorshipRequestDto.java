package com.thinknova.admin.dto;

import com.thinknova.enums.MentorshipRequestStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Data Transfer Object for College Admin to monitor Mentorship Requests.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminMentorshipRequestDto {

    private UUID id;
    private UUID ideaId;
    private String ideaTitle;

    // Student Info
    private UUID studentId;
    private String studentName;
    private String studentEmail;

    // Mentor Info
    private UUID mentorId;
    private String mentorName;
    private String mentorEmail;
    private String mentorHeadline;
    private String mentorCompany;

    // Request Details
    private String requestedGuidance;
    private MentorshipRequestStatus status;
    private String whyRecommended;
    private String notes;
    private String responseNote;
    private LocalDateTime scheduledAt;
    private LocalDateTime createdAt;
}
