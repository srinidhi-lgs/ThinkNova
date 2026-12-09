package com.thinknova.mentor.service;

import com.thinknova.mentor.dto.MentorIncomingRequestResponse;
import com.thinknova.mentor.dto.MentorshipRequestCreateDto;
import com.thinknova.mentor.dto.MentorshipRequestDecisionDto;
import com.thinknova.mentor.dto.MentorshipRequestResponse;
import com.thinknova.security.CustomUserDetails;

import java.util.List;
import java.util.UUID;

/**
 * Service managing student mentorship requests and mentor decisions.
 */
public interface MentorshipRequestService {

    MentorshipRequestResponse createRequest(UUID ideaId, MentorshipRequestCreateDto dto, CustomUserDetails currentUser);

    List<MentorshipRequestResponse> getRequestsForIdea(UUID ideaId, CustomUserDetails currentUser);

    List<MentorshipRequestResponse> getMyRequests(CustomUserDetails currentUser);

    List<MentorIncomingRequestResponse> getIncomingRequestsForMentor(CustomUserDetails currentUser);

    MentorshipRequestResponse respondToRequest(UUID requestId, MentorshipRequestDecisionDto dto, CustomUserDetails currentUser);

    MentorshipRequestResponse cancelRequest(UUID requestId, CustomUserDetails currentUser);
}
