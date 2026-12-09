package com.thinknova.mentor.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

/**
 * DTO for booking a confirmed mentorship session using an available slot.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookSessionDto {

    @NotNull(message = "Availability slot ID is required")
    private UUID slotId;

    private String notes;
}
