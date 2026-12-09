package com.thinknova.idea.entity;

import com.thinknova.auth.entity.User;
import com.thinknova.common.BaseEntity;
import com.thinknova.enums.IdeaStatus;
import com.thinknova.enums.IdeaVisibility;
import com.thinknova.enums.StartupStage;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.SQLRestriction;

/**
 * Entity representing a Student's Startup Idea details.
 */
@Entity
@Table(name = "startup_ideas")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@SQLRestriction("is_deleted = false")
public class StartupIdea extends BaseEntity {

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "short_description", nullable = false, length = 512)
    private String shortDescription;

    @Column(name = "problem_statement", nullable = false, columnDefinition = "TEXT")
    private String problemStatement;

    @Column(name = "proposed_solution", nullable = false, columnDefinition = "TEXT")
    private String proposedSolution;

    @Column(name = "target_audience", nullable = false)
    private String targetAudience;

    @Column(name = "industry", nullable = false, length = 100)
    private String industry;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id", nullable = false)
    private IdeaCategory category;

    @Enumerated(EnumType.STRING)
    @Column(name = "current_stage", nullable = false, length = 50)
    private StartupStage currentStage;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 50)
    private IdeaStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "visibility", nullable = false, length = 50)
    private IdeaVisibility visibility;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;
}
