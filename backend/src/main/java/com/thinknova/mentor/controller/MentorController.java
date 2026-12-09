package com.thinknova.mentor.controller;

import com.thinknova.common.ApiResponse;
import com.thinknova.mentor.dto.*;
import com.thinknova.mentor.service.MentorMatchingService;
import com.thinknova.mentor.service.MentorshipRequestService;
import com.thinknova.mentor.service.MentorshipSchedulingService;
import com.thinknova.security.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Controller exposing REST endpoints for AI-driven Mentor Matching, Mentorship Requests,
 * Mentor Dashboard management, and Session Scheduling.
 */
@RestController
@RequestMapping("/api/mentors")
@RequiredArgsConstructor
@Tag(name = "Mentor Matching & Requests", description = "Endpoints for alumni mentor recommendations, request management, and session scheduling")
public class MentorController {

    private final MentorMatchingService mentorMatchingService;
    private final MentorshipRequestService mentorshipRequestService;
    private final MentorshipSchedulingService mentorshipSchedulingService;

    // --- 1. Recommendation & Discovery Endpoints ---

    @GetMapping("/recommendations")
    @Operation(summary = "Get explainable mentor recommendations", description = "Ranks verified alumni mentors based on startup industry, skills, AI-evaluated capability gaps, and guidance requests.")
    public ResponseEntity<ApiResponse<List<MentorRecommendationResponse>>> getRecommendations(
            @RequestParam UUID ideaId,
            @RequestParam(required = false) String guidance,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {

        List<MentorRecommendationResponse> recommendations =
                mentorMatchingService.getRecommendationsForIdea(ideaId, guidance, currentUser);

        String message = recommendations.isEmpty() ?
                "No matching alumni mentors found for the specified criteria." :
                "Found " + recommendations.size() + " recommended alumni mentors.";

        return ResponseEntity.ok(ApiResponse.success(recommendations, message));
    }

    @GetMapping("/all")
    @Operation(summary = "List all active alumni mentors", description = "Retrieves all active, verified alumni mentors registered in the platform.")
    public ResponseEntity<ApiResponse<List<MentorRecommendationResponse>>> listAllActiveMentors() {
        List<MentorRecommendationResponse> mentors = mentorMatchingService.getAllActiveMentors();
        return ResponseEntity.ok(ApiResponse.success(mentors, "Active alumni mentors retrieved successfully"));
    }

    // --- 2. Student Request Creation & Tracking ---

    @PostMapping("/ideas/{ideaId}/requests")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Submit mentorship request", description = "Submits a mentorship session request to an alumni mentor for a startup idea.")
    public ResponseEntity<ApiResponse<MentorshipRequestResponse>> submitRequest(
            @PathVariable UUID ideaId,
            @Valid @RequestBody MentorshipRequestCreateDto dto,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {

        MentorshipRequestResponse response = mentorshipRequestService.createRequest(ideaId, dto, currentUser);
        return new ResponseEntity<>(ApiResponse.success(response, "Mentorship request submitted successfully"), HttpStatus.CREATED);
    }

    @GetMapping("/ideas/{ideaId}/requests")
    @Operation(summary = "Get mentorship requests for an idea", description = "Retrieves all mentorship requests submitted for a specific startup idea.")
    public ResponseEntity<ApiResponse<List<MentorshipRequestResponse>>> getRequestsForIdea(
            @PathVariable UUID ideaId,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {

        List<MentorshipRequestResponse> requests = mentorshipRequestService.getRequestsForIdea(ideaId, currentUser);
        return ResponseEntity.ok(ApiResponse.success(requests, "Mentorship requests retrieved successfully"));
    }

    @GetMapping("/requests/my")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Get my submitted mentorship requests", description = "Retrieves all mentorship requests submitted by the logged-in student.")
    public ResponseEntity<ApiResponse<List<MentorshipRequestResponse>>> getMyRequests(
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {

        List<MentorshipRequestResponse> requests = mentorshipRequestService.getMyRequests(currentUser);
        return ResponseEntity.ok(ApiResponse.success(requests, "My mentorship requests retrieved successfully"));
    }

    // --- 3. Mentor Dashboard & Request Decisions ---

    @GetMapping("/requests/incoming")
    @PreAuthorize("hasRole('ALUMNI')")
    @Operation(summary = "Get incoming requests for mentor dashboard", description = "Retrieves incoming mentorship requests assigned to the logged-in alumni mentor with student profiles and AI evaluation snapshots.")
    public ResponseEntity<ApiResponse<List<MentorIncomingRequestResponse>>> getIncomingRequests(
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {

        List<MentorIncomingRequestResponse> requests = mentorshipRequestService.getIncomingRequestsForMentor(currentUser);
        return ResponseEntity.ok(ApiResponse.success(requests, "Incoming mentorship requests retrieved successfully"));
    }

    @PutMapping("/requests/{requestId}/respond")
    @PreAuthorize("hasRole('ALUMNI')")
    @Operation(summary = "Accept or reject mentorship request", description = "Allows the assigned mentor to accept or reject a pending request.")
    public ResponseEntity<ApiResponse<MentorshipRequestResponse>> respondToRequest(
            @PathVariable UUID requestId,
            @Valid @RequestBody MentorshipRequestDecisionDto dto,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {

        MentorshipRequestResponse response = mentorshipRequestService.respondToRequest(requestId, dto, currentUser);
        return ResponseEntity.ok(ApiResponse.success(response, "Mentorship request updated to " + response.getStatus()));
    }

    @PutMapping("/requests/{requestId}/cancel")
    @Operation(summary = "Cancel mentorship request", description = "Allows participant to cancel a mentorship request.")
    public ResponseEntity<ApiResponse<MentorshipRequestResponse>> cancelRequest(
            @PathVariable UUID requestId,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {

        MentorshipRequestResponse response = mentorshipRequestService.cancelRequest(requestId, currentUser);
        return ResponseEntity.ok(ApiResponse.success(response, "Mentorship request cancelled successfully"));
    }

    // --- 4. Availability Management ---

    @PostMapping("/availability")
    @PreAuthorize("hasRole('ALUMNI')")
    @Operation(summary = "Publish availability slot", description = "Mentor publishes an open time slot for sessions.")
    public ResponseEntity<ApiResponse<MentorAvailabilitySlotDto>> createAvailabilitySlot(
            @Valid @RequestBody CreateAvailabilitySlotDto dto,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {

        MentorAvailabilitySlotDto slot = mentorshipSchedulingService.createAvailabilitySlot(dto, currentUser);
        return new ResponseEntity<>(ApiResponse.success(slot, "Availability slot published successfully"), HttpStatus.CREATED);
    }

    @GetMapping("/availability/my")
    @PreAuthorize("hasRole('ALUMNI')")
    @Operation(summary = "Get mentor's published slots", description = "Retrieves availability slots created by the logged-in mentor.")
    public ResponseEntity<ApiResponse<List<MentorAvailabilitySlotDto>>> getMyAvailabilitySlots(
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {

        List<MentorAvailabilitySlotDto> slots = mentorshipSchedulingService.getMyAvailabilitySlots(currentUser);
        return ResponseEntity.ok(ApiResponse.success(slots, "Mentor availability slots retrieved successfully"));
    }

    @GetMapping("/{mentorId}/availability")
    @Operation(summary = "Get mentor available future slots", description = "Retrieves unbooked future availability slots for a specific mentor.")
    public ResponseEntity<ApiResponse<List<MentorAvailabilitySlotDto>>> getMentorAvailableSlots(
            @PathVariable UUID mentorId) {

        List<MentorAvailabilitySlotDto> slots = mentorshipSchedulingService.getMentorAvailableSlots(mentorId);
        return ResponseEntity.ok(ApiResponse.success(slots, "Available time slots retrieved successfully"));
    }

    @DeleteMapping("/availability/{slotId}")
    @PreAuthorize("hasRole('ALUMNI')")
    @Operation(summary = "Delete availability slot", description = "Deletes an unbooked availability slot.")
    public ResponseEntity<ApiResponse<Void>> deleteAvailabilitySlot(
            @PathVariable UUID slotId,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {

        mentorshipSchedulingService.deleteAvailabilitySlot(slotId, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Availability slot removed successfully"));
    }

    // --- 5. Session Booking & Management ---

    @PostMapping("/requests/{requestId}/book-session")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Book mentorship session", description = "Student books an available slot for an accepted mentorship request.")
    public ResponseEntity<ApiResponse<MentorshipSessionResponse>> bookSession(
            @PathVariable UUID requestId,
            @Valid @RequestBody BookSessionDto dto,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {

        MentorshipSessionResponse session = mentorshipSchedulingService.bookSession(requestId, dto, currentUser);
        return new ResponseEntity<>(ApiResponse.success(session, "Mentorship session booked successfully"), HttpStatus.CREATED);
    }

    @PutMapping("/sessions/{sessionId}/cancel")
    @Operation(summary = "Cancel mentorship session", description = "Student or mentor cancels a booked session and frees the slot.")
    public ResponseEntity<ApiResponse<MentorshipSessionResponse>> cancelSession(
            @PathVariable UUID sessionId,
            @RequestBody(required = false) CancelSessionDto dto,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {

        MentorshipSessionResponse session = mentorshipSchedulingService.cancelSession(sessionId, dto, currentUser);
        return ResponseEntity.ok(ApiResponse.success(session, "Mentorship session cancelled successfully"));
    }

    @GetMapping("/sessions/my")
    @Operation(summary = "Get user's sessions", description = "Retrieves all booked and past sessions for the logged-in user.")
    public ResponseEntity<ApiResponse<List<MentorshipSessionResponse>>> getMySessions(
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {

        List<MentorshipSessionResponse> sessions = mentorshipSchedulingService.getMySessions(currentUser);
        return ResponseEntity.ok(ApiResponse.success(sessions, "Mentorship sessions retrieved successfully"));
    }

    @GetMapping("/requests/{requestId}/session")
    @Operation(summary = "Get session by request ID", description = "Retrieves the confirmed session for a specific request if booked.")
    public ResponseEntity<ApiResponse<MentorshipSessionResponse>> getSessionByRequestId(
            @PathVariable UUID requestId,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {

        MentorshipSessionResponse session = mentorshipSchedulingService.getSessionByRequestId(requestId, currentUser);
        return ResponseEntity.ok(ApiResponse.success(session, session != null ? "Session details retrieved" : "No booked session for this request yet"));
    }

    @GetMapping("/sessions/{sessionId}")
    @Operation(summary = "Get session by ID", description = "Retrieves session details if authenticated user is participant (student or assigned mentor).")
    public ResponseEntity<ApiResponse<MentorshipSessionResponse>> getSessionById(
            @PathVariable UUID sessionId,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {

        MentorshipSessionResponse session = mentorshipSchedulingService.getSessionById(sessionId, currentUser);
        return ResponseEntity.ok(ApiResponse.success(session, "Session details retrieved successfully"));
    }
}
