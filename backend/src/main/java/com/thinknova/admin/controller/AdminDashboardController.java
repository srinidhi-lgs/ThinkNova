package com.thinknova.admin.controller;

import com.thinknova.admin.dto.*;
import com.thinknova.admin.service.AdminDashboardService;
import com.thinknova.common.ApiResponse;
import com.thinknova.enums.IdeaStatus;
import com.thinknova.enums.MentorshipRequestStatus;
import com.thinknova.enums.MentorshipSessionStatus;
import com.thinknova.enums.RoleType;
import com.thinknova.security.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

/**
 * REST controller for College Incubation Administrators.
 * Exposes platform overview statistics, user management, and startup/mentorship lifecycle monitoring.
 */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "College Admin Operations", description = "Endpoints for platform overview, user management, and ecosystem monitoring")
public class AdminDashboardController {

    private final AdminDashboardService adminDashboardService;

    @GetMapping("/overview")
    @Operation(summary = "Get platform overview telemetry", description = "Returns aggregated counts of students, alumni, verifications, ideas, evaluations, and sessions.")
    public ResponseEntity<ApiResponse<AdminOverviewDto>> getOverview() {
        AdminOverviewDto stats = adminDashboardService.getOverviewStats();
        return ResponseEntity.ok(ApiResponse.success(stats, "Platform overview telemetry retrieved successfully"));
    }

    @GetMapping("/users")
    @Operation(summary = "List and search platform users", description = "Paginated directory of students, alumni, or all users with profile and verification details.")
    public ResponseEntity<ApiResponse<Page<AdminUserDto>>> getUsers(
            @RequestParam(required = false) RoleType role,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean active,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String direction) {

        Sort sort = direction.equalsIgnoreCase("ASC") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<AdminUserDto> users = adminDashboardService.getUsers(role, search, active, pageable);
        return ResponseEntity.ok(ApiResponse.success(users, "Users retrieved successfully"));
    }

    @PatchMapping("/users/{userId}/status")
    @Operation(summary = "Update user active status", description = "Allows administrators to activate or deactivate a platform user.")
    public ResponseEntity<ApiResponse<AdminUserDto>> updateUserStatus(
            @PathVariable UUID userId,
            @Valid @RequestBody UserStatusUpdateRequest request,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails adminUser) {

        AdminUserDto updated = adminDashboardService.updateUserActiveStatus(userId, request.getActive(), adminUser);
        String msg = updated.isActive() ? "User account activated successfully" : "User account deactivated successfully";
        return ResponseEntity.ok(ApiResponse.success(updated, msg));
    }

    @GetMapping("/ideas")
    @Operation(summary = "Monitor startup ideas", description = "Paginated search and monitoring of submitted startup ideas and AI evaluation status.")
    public ResponseEntity<ApiResponse<Page<AdminStartupIdeaDto>>> getStartupIdeas(
            @RequestParam(required = false) IdeaStatus status,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String direction) {

        Sort sort = direction.equalsIgnoreCase("ASC") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<AdminStartupIdeaDto> ideas = adminDashboardService.getStartupIdeas(status, search, pageable);
        return ResponseEntity.ok(ApiResponse.success(ideas, "Startup ideas retrieved successfully"));
    }

    @GetMapping("/mentorship-requests")
    @Operation(summary = "Monitor mentorship requests", description = "Paginated list of student mentorship requests to alumni mentors.")
    public ResponseEntity<ApiResponse<Page<AdminMentorshipRequestDto>>> getMentorshipRequests(
            @RequestParam(required = false) MentorshipRequestStatus status,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String direction) {

        Sort sort = direction.equalsIgnoreCase("ASC") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<AdminMentorshipRequestDto> requests = adminDashboardService.getMentorshipRequests(status, search, pageable);
        return ResponseEntity.ok(ApiResponse.success(requests, "Mentorship requests retrieved successfully"));
    }

    @GetMapping("/sessions")
    @Operation(summary = "Monitor booked mentorship sessions", description = "Paginated list of scheduled and completed mentorship meetings.")
    public ResponseEntity<ApiResponse<Page<AdminMentorshipSessionDto>>> getMentorshipSessions(
            @RequestParam(required = false) MentorshipSessionStatus status,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "startTime") String sortBy,
            @RequestParam(defaultValue = "DESC") String direction) {

        Sort sort = direction.equalsIgnoreCase("ASC") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<AdminMentorshipSessionDto> sessions = adminDashboardService.getMentorshipSessions(status, search, pageable);
        return ResponseEntity.ok(ApiResponse.success(sessions, "Mentorship sessions retrieved successfully"));
    }
}
