package com.thinknova.mentor.dto;

import com.thinknova.enums.MentorshipRequestStatus;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for a mentor's decision to accept or reject an incoming mentorship request.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MentorshipRequestDecisionDto {

    @NotNull(message = "Decision status is required")
    private MentorshipRequestStatus status;

    private String responseNote;
}
