package com.thinknova.admin.service;

import com.thinknova.admin.dto.AdminMentorshipRequestDto;
import com.thinknova.admin.dto.AdminMentorshipSessionDto;
import com.thinknova.admin.dto.AdminOverviewDto;
import com.thinknova.admin.dto.AdminStartupIdeaDto;
import com.thinknova.admin.dto.AdminUserDto;
import com.thinknova.enums.IdeaStatus;
import com.thinknova.enums.MentorshipRequestStatus;
import com.thinknova.enums.MentorshipSessionStatus;
import com.thinknova.enums.RoleType;
import com.thinknova.security.CustomUserDetails;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

/**
 * Service interface for College Administrator Dashboard, User Management, and Monitoring.
 */
public interface AdminDashboardService {

    /**
     * Retrieves aggregated real-time counts and metrics for the admin overview.
     */
    AdminOverviewDto getOverviewStats();

    /**
     * Retrieves paginated and filtered platform users (students, alumni, or all).
     */
    Page<AdminUserDto> getUsers(RoleType role, String search, Boolean isActive, Pageable pageable);

    /**
     * Updates an account's activation status (active/inactive).
     */
    AdminUserDto updateUserActiveStatus(UUID userId, boolean active, CustomUserDetails adminUser);

    /**
     * Retrieves paginated submitted startup ideas with their AI evaluation summary.
     */
    Page<AdminStartupIdeaDto> getStartupIdeas(IdeaStatus status, String search, Pageable pageable);

    /**
     * Retrieves paginated mentorship requests.
     */
    Page<AdminMentorshipRequestDto> getMentorshipRequests(MentorshipRequestStatus status, String search, Pageable pageable);

    /**
     * Retrieves paginated booked mentorship sessions.
     */
    Page<AdminMentorshipSessionDto> getMentorshipSessions(MentorshipSessionStatus status, String search, Pageable pageable);
}
