package com.thinknova.idea.service;

import com.thinknova.idea.dto.IdeaAnalysisResponse;
import com.thinknova.security.CustomUserDetails;

import java.util.UUID;

/**
 * Service managing startup idea AI analysis workflows.
 */
public interface IdeaAnalysisService {

    IdeaAnalysisResponse analyzeIdea(UUID ideaId, CustomUserDetails currentUser);

    IdeaAnalysisResponse getAnalysis(UUID ideaId, CustomUserDetails currentUser);
}
