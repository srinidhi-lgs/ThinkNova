package com.thinknova.idea.service.impl;

import com.thinknova.idea.dto.CategoryResponse;
import com.thinknova.idea.dto.StartupIdeaRequest;
import com.thinknova.idea.dto.StartupIdeaResponse;
import com.thinknova.idea.entity.IdeaCategory;
import com.thinknova.idea.entity.StartupIdea;
import com.thinknova.idea.mapper.StartupIdeaMapper;
import com.thinknova.idea.repository.IdeaCategoryRepository;
import com.thinknova.idea.repository.StartupIdeaRepository;
import com.thinknova.idea.service.IdeaService;
import com.thinknova.enums.IdeaStatus;
import com.thinknova.exception.ApiException;
import com.thinknova.security.CustomUserDetails;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Service implementation managing Startup Ideas operations.
 * Implements specific business rules like unique titles and draft-only deletion.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class IdeaServiceImpl implements IdeaService {

    private final StartupIdeaRepository ideaRepository;
    private final IdeaCategoryRepository categoryRepository;
    private final StartupIdeaMapper ideaMapper;

    @Override
    @Transactional
    public StartupIdeaResponse createIdea(StartupIdeaRequest request, CustomUserDetails currentUser) {
        log.info("Creating startup idea with title: {} for user: {}", request.getTitle(), currentUser.getUsername());

        // Rule: Title must be unique per student
        if (ideaRepository.existsByStudentIdAndTitleIgnoreCase(currentUser.getId(), request.getTitle())) {
            throw new ApiException("You already have an idea with this title.", HttpStatus.CONFLICT);
        }

        IdeaCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ApiException("Selected Category not found.", HttpStatus.NOT_FOUND));

        StartupIdea idea = StartupIdea.builder()
                .title(request.getTitle())
                .shortDescription(request.getShortDescription())
                .problemStatement(request.getProblemStatement())
                .proposedSolution(request.getProposedSolution())
                .targetAudience(request.getTargetAudience())
                .industry(request.getIndustry())
                .category(category)
                .currentStage(request.getCurrentStage())
                .status(IdeaStatus.DRAFT) // Newly created idea starts as DRAFT
                .visibility(request.getVisibility())
                .student(currentUser.getUser())
                .build();

        idea = ideaRepository.save(idea);
        return ideaMapper.toResponse(idea);
    }

    @Override
    @Transactional
    public StartupIdeaResponse updateIdea(UUID id, StartupIdeaRequest request, CustomUserDetails currentUser) {
        log.info("Updating startup idea with ID: {} for user: {}", id, currentUser.getUsername());

        StartupIdea idea = ideaRepository.findById(id)
                .orElseThrow(() -> new ApiException("Startup idea not found.", HttpStatus.NOT_FOUND));

        // Rule: Only the owner can edit
        if (!idea.getStudent().getId().equals(currentUser.getId())) {
            throw new ApiException("You are not authorized to update this idea.", HttpStatus.FORBIDDEN);
        }

        // Rule: Title must be unique per student
        if (ideaRepository.existsByStudentIdAndTitleIgnoreCaseAndIdNot(currentUser.getId(), request.getTitle(), id)) {
            throw new ApiException("You already have an idea with this title.", HttpStatus.CONFLICT);
        }

        IdeaCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ApiException("Selected Category not found.", HttpStatus.NOT_FOUND));

        idea.setTitle(request.getTitle());
        idea.setShortDescription(request.getShortDescription());
        idea.setProblemStatement(request.getProblemStatement());
        idea.setProposedSolution(request.getProposedSolution());
        idea.setTargetAudience(request.getTargetAudience());
        idea.setIndustry(request.getIndustry());
        idea.setCategory(category);
        idea.setCurrentStage(request.getCurrentStage());
        idea.setVisibility(request.getVisibility());

        idea = ideaRepository.save(idea);
        return ideaMapper.toResponse(idea);
    }

    @Override
    @Transactional
    public void deleteIdea(UUID id, CustomUserDetails currentUser) {
        log.info("Deleting startup idea with ID: {} by user: {}", id, currentUser.getUsername());

        StartupIdea idea = ideaRepository.findById(id)
                .orElseThrow(() -> new ApiException("Startup idea not found.", HttpStatus.NOT_FOUND));

        // Rule: Only the owner can delete
        if (!idea.getStudent().getId().equals(currentUser.getId())) {
            throw new ApiException("You are not authorized to delete this idea.", HttpStatus.FORBIDDEN);
        }

        // Rule: Submitted ideas cannot be deleted (only drafts can be deleted)
        if (idea.getStatus() != IdeaStatus.DRAFT) {
            throw new ApiException("Only draft ideas can be deleted.", HttpStatus.BAD_REQUEST);
        }

        ideaRepository.delete(idea);
    }

    @Override
    @Transactional(readOnly = true)
    public StartupIdeaResponse getIdeaDetails(UUID id, CustomUserDetails currentUser) {
        log.info("Fetching details for startup idea ID: {}", id);

        StartupIdea idea = ideaRepository.findById(id)
                .orElseThrow(() -> new ApiException("Startup idea not found.", HttpStatus.NOT_FOUND));

        // Rule: Private ideas can only be viewed by the owner
        if (idea.getVisibility() == com.thinknova.enums.IdeaVisibility.PRIVATE 
                && !idea.getStudent().getId().equals(currentUser.getId())) {
            throw new ApiException("You do not have permission to view this idea.", HttpStatus.FORBIDDEN);
        }

        return ideaMapper.toResponse(idea);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<StartupIdeaResponse> listMyIdeas(String search, IdeaStatus status, Pageable pageable, CustomUserDetails currentUser) {
        log.info("Listing ideas for user: {}", currentUser.getUsername());

        Specification<StartupIdea> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Limit to owner
            predicates.add(cb.equal(root.get("student").get("id"), currentUser.getId()));

            // Filter by status if provided
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }

            // Search by title or shortDescription
            if (search != null && !search.isBlank()) {
                String searchPattern = "%" + search.trim().toLowerCase() + "%";
                Predicate titleLike = cb.like(cb.lower(root.get("title")), searchPattern);
                Predicate descLike = cb.like(cb.lower(root.get("shortDescription")), searchPattern);
                predicates.add(cb.or(titleLike, descLike));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return ideaRepository.findAll(spec, pageable).map(ideaMapper::toResponse);
    }

    @Override
    @Transactional
    public StartupIdeaResponse submitIdea(UUID id, CustomUserDetails currentUser) {
        log.info("Submitting startup idea ID: {}", id);

        StartupIdea idea = ideaRepository.findById(id)
                .orElseThrow(() -> new ApiException("Startup idea not found.", HttpStatus.NOT_FOUND));

        // Rule: Only the owner can submit
        if (!idea.getStudent().getId().equals(currentUser.getId())) {
            throw new ApiException("You are not authorized to submit this idea.", HttpStatus.FORBIDDEN);
        }

        if (idea.getStatus() != IdeaStatus.DRAFT) {
            throw new ApiException("Idea has already been submitted.", HttpStatus.BAD_REQUEST);
        }

        idea.setStatus(IdeaStatus.SUBMITTED);
        idea = ideaRepository.save(idea);
        return ideaMapper.toResponse(idea);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponse> listCategories() {
        return categoryRepository.findAll().stream()
                .map(cat -> {
                    CategoryResponse res = new CategoryResponse();
                    res.setId(cat.getId());
                    res.setName(cat.getName());
                    return res;
                })
                .collect(Collectors.toList());
    }
}
