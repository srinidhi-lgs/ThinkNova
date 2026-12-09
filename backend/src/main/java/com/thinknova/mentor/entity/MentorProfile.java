package com.thinknova.mentor.entity;

import com.thinknova.auth.entity.User;
import com.thinknova.common.BaseEntity;
import com.thinknova.common.converter.StringListJsonConverter;
import com.thinknova.enums.AlumniVerificationStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.SQLRestriction;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Entity representing an Alumni Mentor profile.
 */
@Entity
@Table(name = "mentor_profiles")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@SQLRestriction("is_deleted = false")
public class MentorProfile extends BaseEntity {

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "headline", nullable = false)
    private String headline;

    @Column(name = "company", nullable = false)
    private String company;

    @Column(name = "job_title")
    private String jobTitle;

    @Column(name = "graduation_year")
    private Integer graduationYear;

    @Column(name = "degree", length = 100)
    private String degree;

    @Enumerated(EnumType.STRING)
    @Column(name = "verification_status", nullable = false, length = 50)
    @Builder.Default
    private AlumniVerificationStatus verificationStatus = AlumniVerificationStatus.PENDING;

    @Column(name = "verification_notes", columnDefinition = "TEXT")
    private String verificationNotes;

    @Column(name = "verified_at")
    private LocalDateTime verifiedAt;

    @Column(name = "verified_by")
    private String verifiedBy;

    @Column(name = "industry_domain", nullable = false, length = 100)
    private String industryDomain;

    @Column(name = "years_of_experience", nullable = false)
    @Builder.Default
    private int yearsOfExperience = 1;

    @Column(name = "bio", nullable = false, columnDefinition = "TEXT")
    private String bio;

    @Convert(converter = StringListJsonConverter.class)
    @Column(name = "skills", nullable = false, columnDefinition = "TEXT")
    @Builder.Default
    private List<String> skills = new ArrayList<>();

    @Convert(converter = StringListJsonConverter.class)
    @Column(name = "expertise_areas", nullable = false, columnDefinition = "TEXT")
    @Builder.Default
    private List<String> expertiseAreas = new ArrayList<>();

    @Column(name = "is_available_for_mentoring", nullable = false)
    @Builder.Default
    private boolean availableForMentoring = true;

    @Column(name = "max_active_mentees", nullable = false)
    @Builder.Default
    private int maxActiveMentees = 3;

    @Column(name = "linkedin_url")
    private String linkedinUrl;
}
