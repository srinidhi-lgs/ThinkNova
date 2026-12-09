package com.thinknova.mentor.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Request DTO to submit a mentorship request to a mentor for a specific startup idea.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MentorshipRequestCreateDto {

    @NotNull(message = "Mentor ID is required")
    private UUID mentorId;

    @NotBlank(message = "Requested guidance details cannot be blank")
    private String requestedGuidance;

    private LocalDateTime scheduledAt;

    private String notes;

    private String whyRecommended;
}
