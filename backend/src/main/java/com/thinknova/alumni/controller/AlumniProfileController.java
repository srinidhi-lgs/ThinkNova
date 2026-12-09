package com.thinknova.alumni.controller;

import com.thinknova.alumni.dto.AlumniProfileDto;
import com.thinknova.alumni.service.AlumniProfileService;
import com.thinknova.common.ApiResponse;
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

import java.util.UUID;

/**
 * REST controller for Alumni Profile management.
 */
@RestController
@RequestMapping("/api/alumni/profile")
@RequiredArgsConstructor
@Tag(name = "Alumni Profile Management", description = "Endpoints for alumni mentor profile registration, editing, and retrieval")
public class AlumniProfileController {

    private final AlumniProfileService alumniProfileService;

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('ALUMNI', 'ADMIN')")
    @Operation(summary = "Get current alumni profile", description = "Retrieves the mentor profile of the authenticated alumni or admin.")
    public ResponseEntity<ApiResponse<AlumniProfileDto>> getMyProfile(
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {

        AlumniProfileDto profile = alumniProfileService.getMyProfile(currentUser);
        return ResponseEntity.ok(ApiResponse.success(profile, "Alumni profile retrieved successfully"));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ALUMNI', 'ADMIN')")
    @Operation(summary = "Create alumni profile", description = "Creates a new mentor profile for the authenticated alumni. Status starts as PENDING until verified by college admin.")
    public ResponseEntity<ApiResponse<AlumniProfileDto>> createProfile(
            @Valid @RequestBody AlumniProfileDto dto,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {

        AlumniProfileDto created = alumniProfileService.createOrUpdateMyProfile(dto, currentUser);
        return new ResponseEntity<>(ApiResponse.success(created, "Alumni profile created successfully and submitted for administrator verification"), HttpStatus.CREATED);
    }

    @PutMapping
    @PreAuthorize("hasAnyRole('ALUMNI', 'ADMIN')")
    @Operation(summary = "Update alumni profile", description = "Updates the existing mentor profile for the authenticated alumni.")
    public ResponseEntity<ApiResponse<AlumniProfileDto>> updateProfile(
            @Valid @RequestBody AlumniProfileDto dto,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {

        AlumniProfileDto updated = alumniProfileService.createOrUpdateMyProfile(dto, currentUser);
        return ResponseEntity.ok(ApiResponse.success(updated, "Alumni profile updated successfully"));
    }

    @GetMapping("/{mentorId}")
    @Operation(summary = "Get alumni profile by ID", description = "Retrieves public profile details for an alumni mentor.")
    public ResponseEntity<ApiResponse<AlumniProfileDto>> getProfileById(@PathVariable UUID mentorId) {
        AlumniProfileDto profile = alumniProfileService.getProfileById(mentorId);
        return ResponseEntity.ok(ApiResponse.success(profile, "Alumni profile retrieved successfully"));
    }
}
