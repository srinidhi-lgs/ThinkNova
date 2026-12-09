package com.thinknova.alumni.dto;

import com.thinknova.enums.AlumniVerificationStatus;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Data Transfer Object for Alumni Mentor Profile management.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AlumniProfileDto {

    private UUID id;
    private UUID userId;

    // User details
    @NotBlank(message = "First name is required")
    @Size(max = 100, message = "First name must not exceed 100 characters")
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(max = 100, message = "Last name must not exceed 100 characters")
    private String lastName;

    private String email;
    private String phoneNumber;

    // Profile details
    @NotBlank(message = "Professional headline is required")
    @Size(max = 255, message = "Headline must not exceed 255 characters")
    private String headline;

    @NotBlank(message = "Current company is required")
    @Size(max = 255, message = "Company must not exceed 255 characters")
    private String company;

    @NotBlank(message = "Job title is required")
    @Size(max = 255, message = "Job title must not exceed 255 characters")
    private String jobTitle;

    @NotBlank(message = "Industry domain is required")
    @Size(max = 100, message = "Industry domain must not exceed 100 characters")
    private String industryDomain;

    @Min(value = 0, message = "Years of experience cannot be negative")
    private int yearsOfExperience;

    @NotBlank(message = "Professional biography is required")
    private String bio;

    @NotEmpty(message = "At least one technical or business skill is required")
    private List<String> skills;

    @NotEmpty(message = "At least one area of expertise is required")
    private List<String> expertiseAreas;

    private boolean availableForMentoring;

    @Min(value = 1, message = "Max active mentees must be at least 1")
    @Builder.Default
    private int maxActiveMentees = 3;

    private String linkedinUrl;

    // Relevant graduation details
    private String degree;
    private Integer graduationYear;

    // College verification workflow status
    private AlumniVerificationStatus verificationStatus;
    private String verificationNotes;
    private LocalDateTime verifiedAt;
    private String verifiedBy;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
