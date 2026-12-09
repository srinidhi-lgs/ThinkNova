package com.thinknova.admin.service.impl;

import com.thinknova.admin.dto.*;
import com.thinknova.admin.service.AdminDashboardService;
import com.thinknova.auth.entity.User;
import com.thinknova.auth.repository.UserRepository;
import com.thinknova.enums.*;
import com.thinknova.exception.ApiException;
import com.thinknova.idea.entity.IdeaAnalysis;
import com.thinknova.idea.entity.StartupIdea;
import com.thinknova.idea.repository.IdeaAnalysisRepository;
import com.thinknova.idea.repository.StartupIdeaRepository;
import com.thinknova.mentor.entity.MentorProfile;
import com.thinknova.mentor.entity.MentorshipRequest;
import com.thinknova.mentor.entity.MentorshipSession;
import com.thinknova.mentor.repository.MentorProfileRepository;
import com.thinknova.mentor.repository.MentorshipRequestRepository;
import com.thinknova.mentor.repository.MentorshipSessionRepository;
import com.thinknova.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

/**
 * Service implementation handling administrative dashboard telemetry,
 * user management, and startup/mentorship lifecycle monitoring.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AdminDashboardServiceImpl implements AdminDashboardService {

    private final UserRepository userRepository;
    private final MentorProfileRepository mentorProfileRepository;
    private final StartupIdeaRepository startupIdeaRepository;
    private final IdeaAnalysisRepository ideaAnalysisRepository;
    private final MentorshipRequestRepository mentorshipRequestRepository;
    private final MentorshipSessionRepository mentorshipSessionRepository;

    @Override
    @Transactional(readOnly = true)
    public AdminOverviewDto getOverviewStats() {
        return AdminOverviewDto.builder()
                // Users
                .totalStudents(userRepository.countByRoleNameAndIsDeletedFalse(RoleType.STUDENT))
                .totalAlumni(userRepository.countByRoleNameAndIsDeletedFalse(RoleType.ALUMNI))
                .activeStudents(userRepository.countByRoleNameAndIsActiveTrueAndIsDeletedFalse(RoleType.STUDENT))
                .activeAlumni(userRepository.countByRoleNameAndIsActiveTrueAndIsDeletedFalse(RoleType.ALUMNI))

                // Alumni Verification
                .pendingAlumniVerifications(mentorProfileRepository.countByVerificationStatusAndIsDeletedFalse(AlumniVerificationStatus.PENDING))
                .verifiedAlumni(mentorProfileRepository.countByVerificationStatusAndIsDeletedFalse(AlumniVerificationStatus.VERIFIED))
                .rejectedAlumni(mentorProfileRepository.countByVerificationStatusAndIsDeletedFalse(AlumniVerificationStatus.REJECTED))

                // Startup Ideas
                .totalStartupIdeas(startupIdeaRepository.countByIsDeletedFalse())
                .draftIdeas(startupIdeaRepository.countByStatusAndIsDeletedFalse(IdeaStatus.DRAFT))
                .submittedIdeas(startupIdeaRepository.countByStatusAndIsDeletedFalse(IdeaStatus.SUBMITTED))
                .underReviewIdeas(startupIdeaRepository.countByStatusAndIsDeletedFalse(IdeaStatus.UNDER_REVIEW))
                .approvedIdeas(startupIdeaRepository.countByStatusAndIsDeletedFalse(IdeaStatus.APPROVED))
                .rejectedIdeas(startupIdeaRepository.countByStatusAndIsDeletedFalse(IdeaStatus.REJECTED))

                // AI Evaluations
                .totalAiEvaluations(ideaAnalysisRepository.countByIsDeletedFalse())

                // Mentorship Requests
                .totalMentorshipRequests(mentorshipRequestRepository.countByIsDeletedFalse())
                .pendingRequests(mentorshipRequestRepository.countByStatusAndIsDeletedFalse(MentorshipRequestStatus.PENDING))
                .acceptedRequests(mentorshipRequestRepository.countByStatusAndIsDeletedFalse(MentorshipRequestStatus.ACCEPTED))
                .rejectedRequests(mentorshipRequestRepository.countByStatusAndIsDeletedFalse(MentorshipRequestStatus.REJECTED))
                .completedRequests(mentorshipRequestRepository.countByStatusAndIsDeletedFalse(MentorshipRequestStatus.COMPLETED))

                // Mentorship Sessions
                .totalBookedSessions(mentorshipSessionRepository.countByIsDeletedFalse())
                .scheduledSessions(mentorshipSessionRepository.countByStatusAndIsDeletedFalse(MentorshipSessionStatus.CONFIRMED))
                .completedSessions(mentorshipSessionRepository.countByStatusAndIsDeletedFalse(MentorshipSessionStatus.COMPLETED))
                .cancelledSessions(mentorshipSessionRepository.countByStatusAndIsDeletedFalse(MentorshipSessionStatus.CANCELLED))
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AdminUserDto> getUsers(RoleType role, String search, Boolean isActive, Pageable pageable) {
        Page<User> usersPage = userRepository.searchUsersForAdmin(role, toSearchPattern(search), isActive, pageable);

        return usersPage.map(this::mapToAdminUserDto);
    }

    @Override
    @Transactional
    public AdminUserDto updateUserActiveStatus(UUID userId, boolean active, CustomUserDetails adminUser) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException("User account not found", HttpStatus.NOT_FOUND));

        if (adminUser != null && user.getId().equals(adminUser.getId())) {
            throw new ApiException("Administrators cannot modify their own account active status", HttpStatus.BAD_REQUEST);
        }

        user.setActive(active);
        user = userRepository.save(user);
        log.info("Admin {} updated user {} ({}) active status to: {}",
                adminUser != null ? adminUser.getUsername() : "ADMIN",
                user.getId(), user.getEmail(), active);

        return mapToAdminUserDto(user);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AdminStartupIdeaDto> getStartupIdeas(IdeaStatus status, String search, Pageable pageable) {
        Page<StartupIdea> ideasPage = startupIdeaRepository.searchIdeasForAdmin(status, toSearchPattern(search), pageable);

        return ideasPage.map(this::mapToAdminStartupIdeaDto);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AdminMentorshipRequestDto> getMentorshipRequests(MentorshipRequestStatus status, String search, Pageable pageable) {
        Page<MentorshipRequest> requestsPage = mentorshipRequestRepository.searchRequestsForAdmin(status, toSearchPattern(search), pageable);

        return requestsPage.map(this::mapToAdminMentorshipRequestDto);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AdminMentorshipSessionDto> getMentorshipSessions(MentorshipSessionStatus status, String search, Pageable pageable) {
        Page<MentorshipSession> sessionsPage = mentorshipSessionRepository.searchSessionsForAdmin(status, toSearchPattern(search), pageable);

        return sessionsPage.map(this::mapToAdminMentorshipSessionDto);
    }

    private String toSearchPattern(String search) {
        if (search == null || search.trim().isEmpty()) {
            return null;
        }
        return "%" + search.trim().toLowerCase() + "%";
    }

    // --- Private Mapping Helpers ---

    private AdminUserDto mapToAdminUserDto(User user) {
        AdminUserDto.AdminUserDtoBuilder builder = AdminUserDto.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .role(user.getRole() != null ? user.getRole().getName() : null)
                .active(user.isActive())
                .emailVerified(user.isEmailVerified())
                .createdAt(user.getCreatedAt())
                .lastLogin(user.getLastLogin());

        if (user.getRole() != null && user.getRole().getName() == RoleType.ALUMNI) {
            Optional<MentorProfile> mentorOpt = mentorProfileRepository.findByUserIdAndIsDeletedFalse(user.getId());
            if (mentorOpt.isPresent()) {
                MentorProfile mp = mentorOpt.get();
                builder.mentorId(mp.getId())
                        .headline(mp.getHeadline())
                        .company(mp.getCompany())
                        .jobTitle(mp.getJobTitle())
                        .industryDomain(mp.getIndustryDomain())
                        .yearsOfExperience(mp.getYearsOfExperience())
                        .verificationStatus(mp.getVerificationStatus())
                        .verificationNotes(mp.getVerificationNotes())
                        .verifiedAt(mp.getVerifiedAt())
                        .verifiedBy(mp.getVerifiedBy())
                        .availableForMentoring(mp.isAvailableForMentoring())
                        .maxActiveMentees(mp.getMaxActiveMentees())
                        .linkedinUrl(mp.getLinkedinUrl())
                        .graduationYear(mp.getGraduationYear())
                        .degree(mp.getDegree())
                        .bio(mp.getBio())
                        .skills(mp.getSkills())
                        .expertiseAreas(mp.getExpertiseAreas());
            }
        } else if (user.getRole() != null && user.getRole().getName() == RoleType.STUDENT) {
            builder.ideasCount(startupIdeaRepository.countByStudentIdAndIsDeletedFalse(user.getId()));
        }

        return builder.build();
    }

    private AdminStartupIdeaDto mapToAdminStartupIdeaDto(StartupIdea idea) {
        AdminStartupIdeaDto.AdminStartupIdeaDtoBuilder builder = AdminStartupIdeaDto.builder()
                .id(idea.getId())
                .title(idea.getTitle())
                .shortDescription(idea.getShortDescription())
                .problemStatement(idea.getProblemStatement())
                .proposedSolution(idea.getProposedSolution())
                .targetAudience(idea.getTargetAudience())
                .industry(idea.getIndustry())
                .categoryName(idea.getCategory() != null ? idea.getCategory().getName() : null)
                .currentStage(idea.getCurrentStage())
                .status(idea.getStatus())
                .visibility(idea.getVisibility())
                .studentId(idea.getStudent() != null ? idea.getStudent().getId() : null)
                .studentName(idea.getStudent() != null ? (idea.getStudent().getFirstName() + " " + idea.getStudent().getLastName()).trim() : null)
                .studentEmail(idea.getStudent() != null ? idea.getStudent().getEmail() : null)
                .createdAt(idea.getCreatedAt())
                .updatedAt(idea.getUpdatedAt());

        Optional<IdeaAnalysis> analysisOpt = ideaAnalysisRepository.findTopByIdeaIdAndIsDeletedFalseOrderByCreatedAtDesc(idea.getId());
        if (analysisOpt.isPresent()) {
            IdeaAnalysis a = analysisOpt.get();
            int overall = (a.getMarketDemandScore() + a.getInnovationScore() + a.getFeasibilityScore()) / 3;
            builder.hasAiEvaluation(true)
                    .aiMarketScore(a.getMarketDemandScore())
                    .aiInnovationScore(a.getInnovationScore())
                    .aiFeasibilityScore(a.getFeasibilityScore())
                    .aiOverallScore(overall)
                    .aiRiskLevel(a.getRiskLevel())
                    .aiSummary(a.getSummary());
        } else {
            builder.hasAiEvaluation(false);
        }

        return builder.build();
    }

    private AdminMentorshipRequestDto mapToAdminMentorshipRequestDto(MentorshipRequest req) {
        return AdminMentorshipRequestDto.builder()
                .id(req.getId())
                .ideaId(req.getIdea() != null ? req.getIdea().getId() : null)
                .ideaTitle(req.getIdea() != null ? req.getIdea().getTitle() : null)
                .studentId(req.getStudent() != null ? req.getStudent().getId() : null)
                .studentName(req.getStudent() != null ? (req.getStudent().getFirstName() + " " + req.getStudent().getLastName()).trim() : null)
                .studentEmail(req.getStudent() != null ? req.getStudent().getEmail() : null)
                .mentorId(req.getMentor() != null ? req.getMentor().getId() : null)
                .mentorName(req.getMentor() != null && req.getMentor().getUser() != null ?
                        (req.getMentor().getUser().getFirstName() + " " + req.getMentor().getUser().getLastName()).trim() : null)
                .mentorEmail(req.getMentor() != null && req.getMentor().getUser() != null ? req.getMentor().getUser().getEmail() : null)
                .mentorHeadline(req.getMentor() != null ? req.getMentor().getHeadline() : null)
                .mentorCompany(req.getMentor() != null ? req.getMentor().getCompany() : null)
                .requestedGuidance(req.getRequestedGuidance())
                .status(req.getStatus())
                .whyRecommended(req.getWhyRecommended())
                .notes(req.getNotes())
                .responseNote(req.getResponseNote())
                .scheduledAt(req.getScheduledAt())
                .createdAt(req.getCreatedAt())
                .build();
    }

    private AdminMentorshipSessionDto mapToAdminMentorshipSessionDto(MentorshipSession s) {
        return AdminMentorshipSessionDto.builder()
                .id(s.getId())
                .requestId(s.getRequest() != null ? s.getRequest().getId() : null)
                .slotId(s.getSlot() != null ? s.getSlot().getId() : null)
                .ideaId(s.getRequest() != null && s.getRequest().getIdea() != null ? s.getRequest().getIdea().getId() : null)
                .ideaTitle(s.getRequest() != null && s.getRequest().getIdea() != null ? s.getRequest().getIdea().getTitle() : null)
                .studentId(s.getStudent() != null ? s.getStudent().getId() : null)
                .studentName(s.getStudent() != null ? (s.getStudent().getFirstName() + " " + s.getStudent().getLastName()).trim() : null)
                .studentEmail(s.getStudent() != null ? s.getStudent().getEmail() : null)
                .mentorId(s.getMentor() != null ? s.getMentor().getId() : null)
                .mentorName(s.getMentor() != null && s.getMentor().getUser() != null ?
                        (s.getMentor().getUser().getFirstName() + " " + s.getMentor().getUser().getLastName()).trim() : null)
                .mentorEmail(s.getMentor() != null && s.getMentor().getUser() != null ? s.getMentor().getUser().getEmail() : null)
                .mentorHeadline(s.getMentor() != null ? s.getMentor().getHeadline() : null)
                .mentorCompany(s.getMentor() != null ? s.getMentor().getCompany() : null)
                .startTime(s.getStartTime())
                .endTime(s.getEndTime())
                .status(s.getStatus())
                .meetingLink(s.getMeetingLink())
                .cancellationReason(s.getCancellationReason())
                .createdAt(s.getCreatedAt())
                .build();
    }
}
