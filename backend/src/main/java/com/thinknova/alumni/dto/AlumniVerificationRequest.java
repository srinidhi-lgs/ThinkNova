package com.thinknova.alumni.dto;

import com.thinknova.enums.AlumniVerificationStatus;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request payload for College Admin verifying an alumni profile.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AlumniVerificationRequest {

    @NotNull(message = "Verification status is required (VERIFIED or REJECTED)")
    private AlumniVerificationStatus status;

    private String notes;
}
