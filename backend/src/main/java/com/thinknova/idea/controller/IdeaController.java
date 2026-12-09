package com.thinknova.idea.controller;

import com.thinknova.common.ApiResponse;
import com.thinknova.idea.dto.CategoryResponse;
import com.thinknova.idea.dto.StartupIdeaRequest;
import com.thinknova.idea.dto.StartupIdeaResponse;
import com.thinknova.enums.IdeaStatus;
import com.thinknova.idea.service.IdeaService;
import com.thinknova.security.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Controller exposing REST endpoints for managing Startup Ideas.
 */
@RestController
@RequestMapping("/api/ideas")
@RequiredArgsConstructor
@Tag(name = "Startup Ideas", description = "Endpoints for creating and managing Startup Ideas")
public class IdeaController {

    private final IdeaService ideaService;
    private final com.thinknova.idea.service.IdeaAnalysisService ideaAnalysisService;

    @PostMapping
    @Operation(summary = "Create a startup idea draft", description = "Create a new startup idea in DRAFT status.")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Idea draft created successfully",
                    content = @Content(schema = @Schema(implementation = StartupIdeaResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid request arguments"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "Idea with duplicate title already exists for this student")
    })
    public ResponseEntity<ApiResponse<StartupIdeaResponse>> createIdea(
            @Valid @RequestBody StartupIdeaRequest request,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {
        
        StartupIdeaResponse response = ideaService.createIdea(request, currentUser);
        return new ResponseEntity<>(ApiResponse.success(response, "Startup idea draft created successfully"), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update startup idea details", description = "Modify details of an existing startup idea. Only the owner can edit.")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Idea updated successfully",
                    content = @Content(schema = @Schema(implementation = StartupIdeaResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Unauthorized access modification"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Startup idea not found")
    })
    public ResponseEntity<ApiResponse<StartupIdeaResponse>> updateIdea(
            @PathVariable UUID id,
            @Valid @RequestBody StartupIdeaRequest request,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {
        
        StartupIdeaResponse response = ideaService.updateIdea(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success(response, "Startup idea updated successfully"));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete startup idea", description = "Remove an idea. Only owner can delete, and only if it is in DRAFT status.")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Idea deleted successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Cannot delete non-draft ideas"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Unauthorized deletion attempt")
    })
    public ResponseEntity<ApiResponse<Void>> deleteIdea(
            @PathVariable UUID id,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {
        
        ideaService.deleteIdea(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Startup idea deleted successfully"));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get startup idea details", description = "Fetch complete info for a startup idea. Private ideas are owner-restricted.")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Successfully retrieved details",
                    content = @Content(schema = @Schema(implementation = StartupIdeaResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Private access restriction"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Startup idea not found")
    })
    public ResponseEntity<ApiResponse<StartupIdeaResponse>> getIdeaDetails(
            @PathVariable UUID id,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {
        
        StartupIdeaResponse response = ideaService.getIdeaDetails(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success(response, "Startup idea details retrieved successfully"));
    }

    @GetMapping
    @Operation(summary = "List my startup ideas", description = "Retrieve a paginated list of startup ideas created by the logged-in student.")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Successfully retrieved list")
    })
    public ResponseEntity<ApiResponse<Page<StartupIdeaResponse>>> listMyIdeas(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) IdeaStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String direction,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {
        
        Sort sort = direction.equalsIgnoreCase("DESC") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<StartupIdeaResponse> response = ideaService.listMyIdeas(search, status, pageable, currentUser);
        return ResponseEntity.ok(ApiResponse.success(response, "My startup ideas retrieved successfully"));
    }

    @PostMapping("/{id}/submit")
    @Operation(summary = "Submit startup idea", description = "Submit a startup idea, changing status from DRAFT to SUBMITTED.")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Startup idea submitted successfully",
                    content = @Content(schema = @Schema(implementation = StartupIdeaResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Idea already submitted"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Unauthorized submit attempt")
    })
    public ResponseEntity<ApiResponse<StartupIdeaResponse>> submitIdea(
            @PathVariable UUID id,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {
        
        StartupIdeaResponse response = ideaService.submitIdea(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success(response, "Startup idea submitted successfully"));
    }

    @GetMapping("/categories")
    @Operation(summary = "List categories", description = "Retrieve list of all startup categories in the system.")
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> listCategories() {
        List<CategoryResponse> categories = ideaService.listCategories();
        return ResponseEntity.ok(ApiResponse.success(categories, "Categories retrieved successfully"));
    }

    @PostMapping("/{id}/analyze")
    @Operation(summary = "Analyze startup idea with AI", description = "Evaluates the startup idea and returns market demand, innovation, feasibility scores and strategic insights.")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "AI evaluation completed successfully",
                    content = @Content(schema = @Schema(implementation = com.thinknova.idea.dto.IdeaAnalysisResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Draft ideas cannot be analyzed"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Unauthorized analysis attempt"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Startup idea not found")
    })
    public ResponseEntity<ApiResponse<com.thinknova.idea.dto.IdeaAnalysisResponse>> analyzeIdea(
            @PathVariable UUID id,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {
        
        com.thinknova.idea.dto.IdeaAnalysisResponse response = ideaAnalysisService.analyzeIdea(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success(response, "Startup idea analyzed successfully"));
    }

    @GetMapping("/{id}/analysis")
    @Operation(summary = "Get latest AI analysis for startup idea", description = "Fetches the most recent AI evaluation report for the idea, if available.")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Analysis retrieved successfully",
                    content = @Content(schema = @Schema(implementation = com.thinknova.idea.dto.IdeaAnalysisResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Unauthorized access attempt"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Startup idea not found")
    })
    public ResponseEntity<ApiResponse<com.thinknova.idea.dto.IdeaAnalysisResponse>> getAnalysis(
            @PathVariable UUID id,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails currentUser) {
        
        com.thinknova.idea.dto.IdeaAnalysisResponse response = ideaAnalysisService.getAnalysis(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success(response, response != null ? "AI analysis retrieved successfully" : "No AI analysis found for this idea"));
    }
}
