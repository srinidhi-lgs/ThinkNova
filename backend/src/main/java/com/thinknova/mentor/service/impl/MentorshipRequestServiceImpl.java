package com.thinknova.mentor.service.impl;

import com.thinknova.auth.entity.User;
import com.thinknova.auth.repository.UserRepository;
import com.thinknova.enums.MentorshipRequestStatus;
import com.thinknova.exception.ApiException;
import com.thinknova.idea.entity.IdeaAnalysis;
import com.thinknova.idea.entity.StartupIdea;
import com.thinknova.idea.repository.IdeaAnalysisRepository;
import com.thinknova.idea.repository.StartupIdeaRepository;
import com.thinknova.mentor.dto.MentorIncomingRequestResponse;
import com.thinknova.mentor.dto.MentorshipRequestCreateDto;
import com.thinknova.mentor.dto.MentorshipRequestDecisionDto;
import com.thinknova.mentor.dto.MentorshipRequestResponse;
import com.thinknova.mentor.entity.MentorProfile;
import com.thinknova.mentor.entity.MentorshipRequest;
import com.thinknova.mentor.repository.MentorProfileRepository;
import com.thinknova.mentor.repository.MentorshipRequestRepository;
import com.thinknova.mentor.service.MentorshipRequestService;
import com.thinknova.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Implementation of MentorshipRequestService managing mentorship submissions,
 * mentor decision-making, and status transitions.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class MentorshipRequestServiceImpl implements MentorshipRequestService {

    private final StartupIdeaRepository ideaRepository;
    private final MentorProfileRepository mentorProfileRepository;
    private final MentorshipRequestRepository mentorshipRequestRepository;
    private final UserRepository userRepository;
    private final IdeaAnalysisRepository ideaAnalysisRepository;

    @Override
    @Transactional
    public MentorshipRequestResponse createRequest(
            UUID ideaId, MentorshipRequestCreateDto dto, CustomUserDetails currentUser) {

        log.info("Creating mentorship request for idea ID: {} to mentor ID: {} by user: {}",
                ideaId, dto.getMentorId(), currentUser.getUsername());

        StartupIdea idea = ideaRepository.findById(ideaId)
                .orElseThrow(() -> new ApiException("Startup idea not found", HttpStatus.NOT_FOUND));

        if (!idea.getStudent().getId().equals(currentUser.getId())) {
            throw new ApiException("Only the owner of the startup idea can submit mentorship requests", HttpStatus.FORBIDDEN);
        }

        MentorProfile mentor = mentorProfileRepository.findById(dto.getMentorId())
                .orElseThrow(() -> new ApiException("Mentor profile not found", HttpStatus.NOT_FOUND));

        if (!mentor.isAvailableForMentoring()) {
            throw new ApiException("This alumni mentor is currently not taking new mentorship sessions", HttpStatus.BAD_REQUEST);
        }

        // Prevent duplicate pending or active requests for the same idea and mentor
        boolean hasPending = mentorshipRequestRepository.existsByIdeaIdAndMentorIdAndStatusInAndIsDeletedFalse(
                ideaId, mentor.getId(), List.of(MentorshipRequestStatus.PENDING, MentorshipRequestStatus.ACCEPTED));

        if (hasPending) {
            throw new ApiException("A mentorship request for this mentor is already pending or active for this idea", HttpStatus.CONFLICT);
        }

        User student = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ApiException("User record not found", HttpStatus.NOT_FOUND));

        MentorshipRequest request = MentorshipRequest.builder()
                .idea(idea)
                .student(student)
                .mentor(mentor)
                .requestedGuidance(dto.getRequestedGuidance())
                .status(MentorshipRequestStatus.PENDING)
                .scheduledAt(dto.getScheduledAt())
                .notes(dto.getNotes())
                .whyRecommended(dto.getWhyRecommended())
                .build();

        request = mentorshipRequestRepository.save(request);
        log.info("Successfully persisted mentorship request ID: {}", request.getId());

        return mapToResponse(request);
    }

    @Override
    @Transactional(readOnly = true)
    public List<MentorshipRequestResponse> getRequestsForIdea(UUID ideaId, CustomUserDetails currentUser) {
        StartupIdea idea = ideaRepository.findById(ideaId)
                .orElseThrow(() -> new ApiException("Startup idea not found", HttpStatus.NOT_FOUND));

        boolean isAdmin = currentUser.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ADMIN"));

        if (!isAdmin && !idea.getStudent().getId().equals(currentUser.getId())) {
            throw new ApiException("Unauthorized access to mentorship requests for this idea", HttpStatus.FORBIDDEN);
        }

        return mentorshipRequestRepository.findByIdeaIdAndIsDeletedFalseOrderByCreatedAtDesc(ideaId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<MentorshipRequestResponse> getMyRequests(CustomUserDetails currentUser) {
        return mentorshipRequestRepository.findByStudentIdAndIsDeletedFalseOrderByCreatedAtDesc(currentUser.getId())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<MentorIncomingRequestResponse> getIncomingRequestsForMentor(CustomUserDetails currentUser) {
        MentorProfile mentor = mentorProfileRepository.findByUserIdAndIsDeletedFalse(currentUser.getId())
                .orElseThrow(() -> new ApiException("No registered alumni mentor profile found for this user account.", HttpStatus.FORBIDDEN));

        List<MentorshipRequest> requests =
                mentorshipRequestRepository.findByMentorIdAndIsDeletedFalseOrderByCreatedAtDesc(mentor.getId());

        List<MentorIncomingRequestResponse> responses = new ArrayList<>();

        for (MentorshipRequest req : requests) {
            StartupIdea idea = req.getIdea();
            User student = req.getStudent();

            Optional<IdeaAnalysis> analysisOpt = idea != null ?
                    ideaAnalysisRepository.findTopByIdeaIdAndIsDeletedFalseOrderByCreatedAtDesc(idea.getId()) :
                    Optional.empty();

            IdeaAnalysis analysis = analysisOpt.orElse(null);

            MentorIncomingRequestResponse item = MentorIncomingRequestResponse.builder()
                    .requestId(req.getId())
                    .mentorId(req.getMentor() != null ? req.getMentor().getId() : mentor.getId())
                    .status(req.getStatus())
                    .requestedAt(req.getCreatedAt())
                    .scheduledAt(req.getScheduledAt())
                    .requestedGuidance(req.getRequestedGuidance())
                    .notes(req.getNotes())
                    .whyRecommended(req.getWhyRecommended())
                    .responseNote(req.getResponseNote())
                    // Student Info
                    .studentId(student != null ? student.getId() : null)
                    .studentName(student != null ? student.getFirstName() + " " + student.getLastName() : "Student")
                    .studentEmail(student != null ? student.getEmail() : "")
                    .studentPhoneNumber(student != null ? student.getPhoneNumber() : null)
                    .studentProfileImage(student != null ? student.getProfileImage() : null)
                    // Idea Info
                    .ideaId(idea != null ? idea.getId() : null)
                    .ideaTitle(idea != null ? idea.getTitle() : "Startup Idea")
                    .ideaShortDescription(idea != null ? idea.getShortDescription() : "")
                    .ideaIndustry(idea != null ? idea.getIndustry() : "")
                    .ideaCategory(idea != null && idea.getCategory() != null ? idea.getCategory().getName() : "")
                    .currentStage(idea != null && idea.getCurrentStage() != null ? idea.getCurrentStage().name() : "")
                    // AI Evaluation Snapshot
                    .marketDemandScore(analysis != null ? analysis.getMarketDemandScore() : null)
                    .innovationScore(analysis != null ? analysis.getInnovationScore() : null)
                    .feasibilityScore(analysis != null ? analysis.getFeasibilityScore() : null)
                    .riskLevel(analysis != null ? analysis.getRiskLevel() : null)
                    .aiSummary(analysis != null ? analysis.getSummary() : null)
                    .aiRecommendations(analysis != null ? analysis.getRecommendations() : null)
                    .capabilityGaps(analysis != null ? analysis.getCapabilityGaps() : null)
                    .build();

            responses.add(item);
        }

        return responses;
    }

    @Override
    @Transactional
    public MentorshipRequestResponse respondToRequest(
            UUID requestId, MentorshipRequestDecisionDto dto, CustomUserDetails currentUser) {

        MentorshipRequest request = mentorshipRequestRepository.findById(requestId)
                .orElseThrow(() -> new ApiException("Mentorship request not found", HttpStatus.NOT_FOUND));

        // Enforce ownership: only the assigned mentor can respond
        if (!request.getMentor().getUser().getId().equals(currentUser.getId())) {
            throw new ApiException("You are not authorized to respond to this mentorship request", HttpStatus.FORBIDDEN);
        }

        // Prevent repeated or invalid status transitions
        if (request.getStatus() != MentorshipRequestStatus.PENDING) {
            throw new ApiException("Cannot respond to request. Current status is already " + request.getStatus() +
                    ". Only PENDING requests can be accepted or rejected.", HttpStatus.BAD_REQUEST);
        }

        if (dto.getStatus() != MentorshipRequestStatus.ACCEPTED && dto.getStatus() != MentorshipRequestStatus.REJECTED) {
            throw new ApiException("Decision status must be either ACCEPTED or REJECTED", HttpStatus.BAD_REQUEST);
        }

        request.setStatus(dto.getStatus());
        request.setResponseNote(dto.getResponseNote());

        request = mentorshipRequestRepository.save(request);
        log.info("Mentor {} responded to request ID: {} with decision: {}",
                currentUser.getUsername(), request.getId(), dto.getStatus());

        return mapToResponse(request);
    }

    @Override
    @Transactional
    public MentorshipRequestResponse cancelRequest(UUID requestId, CustomUserDetails currentUser) {
        MentorshipRequest request = mentorshipRequestRepository.findById(requestId)
                .orElseThrow(() -> new ApiException("Mentorship request not found", HttpStatus.NOT_FOUND));

        boolean isStudent = request.getStudent().getId().equals(currentUser.getId());
        boolean isMentor = request.getMentor().getUser().getId().equals(currentUser.getId());

        if (!isStudent && !isMentor) {
            throw new ApiException("You are not authorized to cancel this mentorship request", HttpStatus.FORBIDDEN);
        }

        if (request.getStatus() == MentorshipRequestStatus.COMPLETED || request.getStatus() == MentorshipRequestStatus.REJECTED) {
            throw new ApiException("Cannot cancel request in status " + request.getStatus(), HttpStatus.BAD_REQUEST);
        }

        request.setStatus(MentorshipRequestStatus.CANCELLED);
        request = mentorshipRequestRepository.save(request);

        return mapToResponse(request);
    }

    private MentorshipRequestResponse mapToResponse(MentorshipRequest req) {
        String studentName = req.getStudent() != null ?
                req.getStudent().getFirstName() + " " + req.getStudent().getLastName() : "Student";
        String mentorName = req.getMentor() != null && req.getMentor().getUser() != null ?
                req.getMentor().getUser().getFirstName() + " " + req.getMentor().getUser().getLastName() : "Alumni Mentor";

        return MentorshipRequestResponse.builder()
                .id(req.getId())
                .ideaId(req.getIdea() != null ? req.getIdea().getId() : null)
                .ideaTitle(req.getIdea() != null ? req.getIdea().getTitle() : null)
                .studentId(req.getStudent() != null ? req.getStudent().getId() : null)
                .studentName(studentName)
                .mentorId(req.getMentor() != null ? req.getMentor().getId() : null)
                .mentorName(mentorName)
                .mentorHeadline(req.getMentor() != null ? req.getMentor().getHeadline() : null)
                .mentorCompany(req.getMentor() != null ? req.getMentor().getCompany() : null)
                .requestedGuidance(req.getRequestedGuidance())
                .status(req.getStatus())
                .scheduledAt(req.getScheduledAt())
                .notes(req.getNotes())
                .whyRecommended(req.getWhyRecommended())
                .responseNote(req.getResponseNote())
                .createdAt(req.getCreatedAt())
                .build();
    }
}
