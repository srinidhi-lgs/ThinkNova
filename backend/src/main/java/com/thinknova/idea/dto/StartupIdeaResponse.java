package com.thinknova.idea.dto;

import com.thinknova.enums.IdeaStatus;
import com.thinknova.enums.IdeaVisibility;
import com.thinknova.enums.StartupStage;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Data Transfer Object representing Startup Idea details returned to clients.
 */
@Data
public class StartupIdeaResponse {
    private UUID id;
    private String title;
    private String shortDescription;
    private String problemStatement;
    private String proposedSolution;
    private String targetAudience;
    private String industry;
    private CategoryResponse category;
    private StartupStage currentStage;
    private IdeaStatus status;
    private IdeaVisibility visibility;
    private String studentName;
    private UUID studentId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
