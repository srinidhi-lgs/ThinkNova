package com.thinknova.mentor.service;

import com.thinknova.mentor.dto.*;
import com.thinknova.security.CustomUserDetails;

import java.util.List;
import java.util.UUID;

/**
 * Service managing mentor availability publication, session booking, and lifecycle.
 */
public interface MentorshipSchedulingService {

    MentorAvailabilitySlotDto createAvailabilitySlot(CreateAvailabilitySlotDto dto, CustomUserDetails currentUser);

    List<MentorAvailabilitySlotDto> getMentorAvailableSlots(UUID mentorId);

    List<MentorAvailabilitySlotDto> getMyAvailabilitySlots(CustomUserDetails currentUser);

    void deleteAvailabilitySlot(UUID slotId, CustomUserDetails currentUser);

    MentorshipSessionResponse bookSession(UUID requestId, BookSessionDto dto, CustomUserDetails currentUser);

    MentorshipSessionResponse cancelSession(UUID sessionId, CancelSessionDto dto, CustomUserDetails currentUser);

    List<MentorshipSessionResponse> getMySessions(CustomUserDetails currentUser);

    MentorshipSessionResponse getSessionByRequestId(UUID requestId, CustomUserDetails currentUser);

    MentorshipSessionResponse getSessionById(UUID sessionId, CustomUserDetails currentUser);
}
