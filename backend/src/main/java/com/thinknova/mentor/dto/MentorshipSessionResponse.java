package com.thinknova.mentor.dto;

import com.thinknova.enums.MentorshipSessionStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Response DTO representing a confirmed or past mentorship session.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MentorshipSessionResponse {
    private UUID id;
    private UUID requestId;
    private UUID slotId;

    // Startup info
    private UUID ideaId;
    private String ideaTitle;
    private String ideaCategory;

    // Student info
    private UUID studentId;
    private String studentName;
    private String studentEmail;

    // Mentor info
    private UUID mentorId;
    private String mentorName;
    private String mentorHeadline;
    private String mentorCompany;

    // Session time & status
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private MentorshipSessionStatus status;
    private String meetingLink;
    private String cancellationReason;
    private LocalDateTime createdAt;
}
