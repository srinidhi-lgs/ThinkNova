package com.thinknova.mentor.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for cancelling a scheduled mentorship session.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CancelSessionDto {
    private String cancellationReason;
}
