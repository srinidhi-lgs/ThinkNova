package com.thinknova.idea.service;

import com.thinknova.idea.dto.CategoryResponse;
import com.thinknova.idea.dto.StartupIdeaRequest;
import com.thinknova.idea.dto.StartupIdeaResponse;
import com.thinknova.enums.IdeaStatus;
import com.thinknova.security.CustomUserDetails;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

/**
 * Service interface managing Startup Idea business processes.
 */
public interface IdeaService {

    StartupIdeaResponse createIdea(StartupIdeaRequest request, CustomUserDetails currentUser);

    StartupIdeaResponse updateIdea(UUID id, StartupIdeaRequest request, CustomUserDetails currentUser);

    void deleteIdea(UUID id, CustomUserDetails currentUser);

    StartupIdeaResponse getIdeaDetails(UUID id, CustomUserDetails currentUser);

    Page<StartupIdeaResponse> listMyIdeas(String search, IdeaStatus status, Pageable pageable, CustomUserDetails currentUser);

    StartupIdeaResponse submitIdea(UUID id, CustomUserDetails currentUser);

    List<CategoryResponse> listCategories();
}
