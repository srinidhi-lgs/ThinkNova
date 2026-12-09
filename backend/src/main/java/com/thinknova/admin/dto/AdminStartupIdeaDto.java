package com.thinknova.admin.dto;

import com.thinknova.enums.IdeaStatus;
import com.thinknova.enums.IdeaVisibility;
import com.thinknova.enums.StartupStage;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Data Transfer Object for College Admin to monitor submitted Startup Ideas.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminStartupIdeaDto {

    private UUID id;
    private String title;
    private String shortDescription;
    private String problemStatement;
    private String proposedSolution;
    private String targetAudience;
    private String industry;
    private String categoryName;
    private StartupStage currentStage;
    private IdeaStatus status;
    private IdeaVisibility visibility;

    // Student Owner
    private UUID studentId;
    private String studentName;
    private String studentEmail;

    // AI Evaluation Snapshot
    private boolean hasAiEvaluation;
    private Integer aiMarketScore;
    private Integer aiInnovationScore;
    private Integer aiFeasibilityScore;
    private Integer aiOverallScore;
    private String aiRiskLevel;
    private String aiSummary;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
