package com.thinknova.admin.dto;

import com.thinknova.enums.AlumniVerificationStatus;
import com.thinknova.enums.RoleType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Data Transfer Object for College Admin user management (Students & Alumni).
 * Masks sensitive fields (passwords, tokens) and exposes profile, status, and verification metrics.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminUserDto {

    private UUID id;
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private RoleType role;
    private boolean active;
    private boolean emailVerified;
    private LocalDateTime createdAt;
    private LocalDateTime lastLogin;

    // Student specific metadata
    private Long ideasCount;

    // Alumni specific metadata (populated when role == ALUMNI and mentor profile exists)
    private UUID mentorId;
    private String headline;
    private String company;
    private String jobTitle;
    private String industryDomain;
    private Integer yearsOfExperience;
    private AlumniVerificationStatus verificationStatus;
    private String verificationNotes;
    private LocalDateTime verifiedAt;
    private String verifiedBy;
    private Boolean availableForMentoring;
    private Integer maxActiveMentees;
    private String linkedinUrl;
    private Integer graduationYear;
    private String degree;
    private String bio;
    private List<String> skills;
    private List<String> expertiseAreas;
}
