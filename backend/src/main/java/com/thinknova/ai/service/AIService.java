package com.thinknova.ai.service;

import com.thinknova.ai.dto.IdeaAnalysisResult;
import com.thinknova.idea.entity.StartupIdea;

/**
 * Service interface for AI-powered evaluation of startup ideas.
 */
public interface AIService {

    IdeaAnalysisResult evaluateIdea(StartupIdea idea);
}
