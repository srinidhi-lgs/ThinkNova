package com.thinknova.admin.controller;

import com.thinknova.alumni.dto.AlumniProfileDto;
import com.thinknova.alumni.dto.AlumniVerificationRequest;
import com.thinknova.alumni.service.AlumniProfileService;
import com.thinknova.common.ApiResponse;
import com.thinknova.enums.AlumniVerificationStatus;
import com.thinknova.security.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * REST controller for College Administrators to manage alumni verification workflows.
 */
@RestController
@RequestMapping("/api/admin/alumni")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin Alumni Verification", description = "Authorized college administrator endpoints for verifying alumni mentor profiles")
public class AdminAlumniController {

    private final AlumniProfileService alumniProfileService;

    @GetMapping("/verifications")
    @Operation(summary = "List alumni profiles for verification review", description = "Retrieves all alumni profiles with optional filter by verification status (PENDING, VERIFIED, REJECTED).")
    public ResponseEntity<ApiResponse<List<AlumniProfileDto>>> getAlumniVerifications(
            @RequestParam(required = false) AlumniVerificationStatus status) {

        List<AlumniProfileDto> profiles = alumniProfileService.getProfilesForAdmin(status);
        String msg = profiles.isEmpty() ? "No alumni profiles found matching status: " + status :
                "Found " + profiles.size() + " alumni profile(s).";
        return ResponseEntity.ok(ApiResponse.success(profiles, msg));
    }

    @GetMapping("/{mentorId}")
    @Operation(summary = "Get full alumni profile details", description = "Retrieves complete alumni mentor profile details for administrator review.")
    public ResponseEntity<ApiResponse<AlumniProfileDto>> getAlumniProfileDetails(@PathVariable UUID mentorId) {
        AlumniProfileDto profile = alumniProfileService.getProfileById(mentorId);
        return ResponseEntity.ok(ApiResponse.success(profile, "Alumni profile retrieved successfully"));
    }

    @PutMapping("/{mentorId}/verify")
    @Operation(summary = "Review and verify alumni profile", description = "Allows college administrators to verify (approve) or reject an alumni mentor profile with review notes.")
    public ResponseEntity<ApiResponse<AlumniProfileDto>> verifyAlumni(
            @PathVariable UUID mentorId,
            @Valid @RequestBody AlumniVerificationRequest request,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails adminUser) {

        AlumniProfileDto updated = alumniProfileService.verifyAlumniProfile(mentorId, request, adminUser);
        return ResponseEntity.ok(ApiResponse.success(updated, "Alumni verification status updated to " + updated.getVerificationStatus()));
    }
}
