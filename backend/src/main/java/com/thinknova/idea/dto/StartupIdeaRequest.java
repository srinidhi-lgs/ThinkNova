package com.thinknova.idea.dto;

import com.thinknova.enums.IdeaVisibility;
import com.thinknova.enums.StartupStage;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.UUID;

/**
 * Data Transfer Object for creating or updating a Startup Idea.
 */
@Data
public class StartupIdeaRequest {

    @NotBlank(message = "Title is required")
    @Size(max = 255, message = "Title must not exceed 255 characters")
    private String title;

    @NotBlank(message = "Short description is required")
    @Size(max = 512, message = "Short description must not exceed 512 characters")
    private String shortDescription;

    @NotBlank(message = "Problem statement is required")
    private String problemStatement;

    @NotBlank(message = "Proposed solution is required")
    private String proposedSolution;

    @NotBlank(message = "Target audience is required")
    @Size(max = 255, message = "Target audience must not exceed 255 characters")
    private String targetAudience;

    @NotBlank(message = "Industry is required")
    @Size(max = 100, message = "Industry must not exceed 100 characters")
    private String industry;

    @NotNull(message = "Category ID is required")
    private UUID categoryId;

    @NotNull(message = "Current stage is required")
    private StartupStage currentStage;

    @NotNull(message = "Visibility is required")
    private IdeaVisibility visibility;
}
