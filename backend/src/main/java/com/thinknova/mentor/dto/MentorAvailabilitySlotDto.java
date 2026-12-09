package com.thinknova.mentor.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * DTO representing an availability time slot published by a mentor.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MentorAvailabilitySlotDto {
    private UUID id;
    private UUID mentorId;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private boolean isBooked;
    private LocalDateTime createdAt;
}
