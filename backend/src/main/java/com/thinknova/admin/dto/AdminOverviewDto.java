package com.thinknova.admin.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Data Transfer Object containing real-time platform metrics and counts for College Admin Dashboard.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminOverviewDto {

    // Users
    private long totalStudents;
    private long totalAlumni;
    private long activeStudents;
    private long activeAlumni;

    // Alumni Verification Breakdown
    private long pendingAlumniVerifications;
    private long verifiedAlumni;
    private long rejectedAlumni;

    // Startup Ideas
    private long totalStartupIdeas;
    private long draftIdeas;
    private long submittedIdeas;
    private long underReviewIdeas;
    private long approvedIdeas;
    private long rejectedIdeas;

    // AI Idea Evaluations
    private long totalAiEvaluations;

    // Mentorship
    private long totalMentorshipRequests;
    private long pendingRequests;
    private long acceptedRequests;
    private long rejectedRequests;
    private long completedRequests;

    // Sessions
    private long totalBookedSessions;
    private long scheduledSessions;
    private long completedSessions;
    private long cancelledSessions;
}
