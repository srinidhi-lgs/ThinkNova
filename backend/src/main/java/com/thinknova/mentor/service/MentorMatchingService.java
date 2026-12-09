package com.thinknova.mentor.service;

import com.thinknova.mentor.dto.MentorRecommendationResponse;
import com.thinknova.security.CustomUserDetails;

import java.util.List;
import java.util.UUID;

/**
 * Service for computing explainable mentor recommendations for startup ideas.
 */
public interface MentorMatchingService {

    List<MentorRecommendationResponse> getRecommendationsForIdea(
            UUID ideaId, String studentGuidance, CustomUserDetails currentUser);

    List<MentorRecommendationResponse> getAllActiveMentors();
}
