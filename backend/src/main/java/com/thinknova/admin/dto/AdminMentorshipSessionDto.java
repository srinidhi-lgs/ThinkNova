package com.thinknova.admin.dto;

import com.thinknova.enums.MentorshipSessionStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Data Transfer Object for College Admin to monitor Booked Mentorship Sessions.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminMentorshipSessionDto {

    private UUID id;
    private UUID requestId;
    private UUID slotId;

    // Idea Info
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

    // Session Details
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private MentorshipSessionStatus status;
    private String meetingLink;
    private String cancellationReason;
    private LocalDateTime createdAt;
}
