package com.thinknova.mentor.entity;

import com.thinknova.auth.entity.User;
import com.thinknova.common.BaseEntity;
import com.thinknova.enums.MentorshipRequestStatus;
import com.thinknova.idea.entity.StartupIdea;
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

import java.time.LocalDateTime;

/**
 * Entity representing a Mentorship Request submitted by a student to an alumni mentor.
 */
@Entity
@Table(name = "mentorship_requests")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@SQLRestriction("is_deleted = false")
public class MentorshipRequest extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "idea_id", nullable = false)
    private StartupIdea idea;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "mentor_id", nullable = false)
    private MentorProfile mentor;

    @Column(name = "requested_guidance", nullable = false, columnDefinition = "TEXT")
    private String requestedGuidance;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 50)
    @Builder.Default
    private MentorshipRequestStatus status = MentorshipRequestStatus.PENDING;

    @Column(name = "scheduled_at")
    private LocalDateTime scheduledAt;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    @Column(name = "why_recommended", columnDefinition = "TEXT")
    private String whyRecommended;

    @Column(name = "response_note", columnDefinition = "TEXT")
    private String responseNote;
}
