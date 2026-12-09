package com.thinknova.mentor.service;

import com.thinknova.auth.entity.Role;
import com.thinknova.auth.entity.User;
import com.thinknova.auth.repository.UserRepository;
import com.thinknova.enums.AlumniVerificationStatus;
import com.thinknova.enums.MentorshipRequestStatus;
import com.thinknova.enums.RoleType;
import com.thinknova.exception.ApiException;
import com.thinknova.idea.entity.IdeaCategory;
import com.thinknova.idea.entity.StartupIdea;
import com.thinknova.idea.repository.IdeaAnalysisRepository;
import com.thinknova.idea.repository.StartupIdeaRepository;
import com.thinknova.mentor.dto.MentorIncomingRequestResponse;
import com.thinknova.mentor.dto.MentorRecommendationResponse;
import com.thinknova.mentor.dto.MentorshipRequestCreateDto;
import com.thinknova.mentor.dto.MentorshipRequestDecisionDto;
import com.thinknova.mentor.dto.MentorshipRequestResponse;
import com.thinknova.mentor.entity.MentorProfile;
import com.thinknova.mentor.entity.MentorshipRequest;
import com.thinknova.mentor.repository.MentorProfileRepository;
import com.thinknova.mentor.repository.MentorshipRequestRepository;
import com.thinknova.mentor.service.impl.MentorMatchingServiceImpl;
import com.thinknova.mentor.service.impl.MentorshipRequestServiceImpl;
import com.thinknova.security.CustomUserDetails;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MentorDomainMatchingWorkflowTest {

    @Mock
    private StartupIdeaRepository ideaRepository;

    @Mock
    private IdeaAnalysisRepository analysisRepository;

    @Mock
    private MentorProfileRepository mentorProfileRepository;

    @Mock
    private MentorshipRequestRepository mentorshipRequestRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private MentorMatchingServiceImpl matchingService;

    @InjectMocks
    private MentorshipRequestServiceImpl requestService;

    private User studentUser;
    private CustomUserDetails studentDetails;

    private User aiMentorUser;
    private CustomUserDetails aiMentorDetails;
    private MentorProfile aiMentorProfile;

    private User webDevMentorUser;
    private CustomUserDetails webDevMentorDetails;
    private MentorProfile webDevMentorProfile;

    private StartupIdea aiStartupIdea;
    private IdeaCategory aiCategory;

    @BeforeEach
    void setUp() {
        Role studentRole = Role.builder().name(RoleType.STUDENT).build();
        studentRole.setId(UUID.randomUUID());
        studentUser = User.builder()
                .firstName("Alex")
                .lastName("Student")
                .email("alex.student@thinknova.edu")
                .role(studentRole)
                .isActive(true)
                .build();
        studentUser.setId(UUID.fromString("10000000-0000-0000-0000-000000000001"));
        studentDetails = new CustomUserDetails(studentUser);

        Role alumniRole = Role.builder().name(RoleType.ALUMNI).build();
        alumniRole.setId(UUID.randomUUID());

        // AI Mentor
        aiMentorUser = User.builder()
                .firstName("Alex")
                .lastName("Rivera")
                .email("alex.ai@thinknova.edu")
                .role(alumniRole)
                .isActive(true)
                .build();
        aiMentorUser.setId(UUID.fromString("20000000-0000-0000-0000-000000000002"));
        aiMentorDetails = new CustomUserDetails(aiMentorUser);

        aiMentorProfile = MentorProfile.builder()
                .user(aiMentorUser)
                .headline("Principal ML Engineer")
                .company("CognitiveWorks Labs")
                .industryDomain("AI / Machine Learning")
                .yearsOfExperience(8)
                .bio("AI expert in LLMs and deep learning.")
                .skills(List.of("AI / Machine Learning", "LLM Orchestration", "Python", "Vector Databases"))
                .expertiseAreas(List.of("Technical Feasibility", "System Scalability"))
                .verificationStatus(AlumniVerificationStatus.VERIFIED)
                .availableForMentoring(true)
                .build();
        aiMentorProfile.setId(UUID.fromString("30000000-0000-0000-0000-000000000003"));

        // Web Dev Mentor
        webDevMentorUser = User.builder()
                .firstName("Liam")
                .lastName("Zhao")
                .email("liam.webdev@thinknova.edu")
                .role(alumniRole)
                .isActive(true)
                .build();
        webDevMentorUser.setId(UUID.fromString("40000000-0000-0000-0000-000000000004"));
        webDevMentorDetails = new CustomUserDetails(webDevMentorUser);

        webDevMentorProfile = MentorProfile.builder()
                .user(webDevMentorUser)
                .headline("Senior Full Stack Architect")
                .company("StackForge Systems")
                .industryDomain("Web Development / Full Stack")
                .yearsOfExperience(7)
                .bio("Full stack specialist in React and Node microservices.")
                .skills(List.of("Web Development / Full Stack", "React", "Node.js", "TypeScript"))
                .expertiseAreas(List.of("Full Stack Architecture", "API Design"))
                .verificationStatus(AlumniVerificationStatus.VERIFIED)
                .availableForMentoring(true)
                .build();
        webDevMentorProfile.setId(UUID.fromString("50000000-0000-0000-0000-000000000005"));

        // AI Startup Idea
        aiCategory = IdeaCategory.builder().name("AI").build();
        aiCategory.setId(UUID.randomUUID());

        aiStartupIdea = StartupIdea.builder()
                .title("NeuroQuery - Enterprise AI Assistant")
                .shortDescription("Autonomous LLM agent for enterprise knowledge retrieval")
                .problemStatement("Knowledge workers spend 30% of their time searching internal docs")
                .proposedSolution("Fine-tuned LLM agents integrated with vector databases")
                .targetAudience("B2B Tech Companies")
                .industry("AI / Machine Learning")
                .category(aiCategory)
                .student(studentUser)
                .build();
        aiStartupIdea.setId(UUID.fromString("60000000-0000-0000-0000-000000000006"));
    }

    @Test
    @DisplayName("Domain Matching: Correctly ranks domain-specific mentor and excludes unrelated mentors")
    void testDomainMatchingRecommendsCorrectAlumnus() {
        when(ideaRepository.findById(aiStartupIdea.getId())).thenReturn(Optional.of(aiStartupIdea));
        when(analysisRepository.findTopByIdeaIdAndIsDeletedFalseOrderByCreatedAtDesc(aiStartupIdea.getId()))
                .thenReturn(Optional.empty());
        when(mentorProfileRepository.findAllActiveMentors())
                .thenReturn(List.of(aiMentorProfile, webDevMentorProfile));

        List<MentorRecommendationResponse> recommendations =
                matchingService.getRecommendationsForIdea(aiStartupIdea.getId(), "LLM Orchestration guidance", studentDetails);

        assertNotNull(recommendations);
        assertFalse(recommendations.isEmpty(), "Expected at least one matching mentor");
        assertEquals(aiMentorProfile.getId(), recommendations.get(0).getMentorId());
        assertEquals("Alex Rivera", recommendations.get(0).getFullName());
        assertEquals("AI / Machine Learning", recommendations.get(0).getIndustryDomain());
        assertTrue(recommendations.get(0).getMatchScore() >= 35);
        assertTrue(recommendations.get(0).getMatchReasons().stream().anyMatch(r -> r.contains("Primary Domain Alignment")));
    }

    @Test
    @DisplayName("Routing: Request sent to AI mentor appears ONLY in AI mentor dashboard, not Web Dev mentor")
    void testRequestRoutingIsolationBetweenAlumniDashboards() {
        MentorshipRequest request = MentorshipRequest.builder()
                .idea(aiStartupIdea)
                .student(studentUser)
                .mentor(aiMentorProfile)
                .requestedGuidance("Need assistance evaluating LLM latency")
                .status(MentorshipRequestStatus.PENDING)
                .build();
        request.setId(UUID.randomUUID());
        request.setCreatedAt(LocalDateTime.now());

        // AI Mentor queries incoming requests
        when(mentorProfileRepository.findByUserIdAndIsDeletedFalse(aiMentorUser.getId()))
                .thenReturn(Optional.of(aiMentorProfile));
        when(mentorshipRequestRepository.findByMentorIdAndIsDeletedFalseOrderByCreatedAtDesc(aiMentorProfile.getId()))
                .thenReturn(List.of(request));

        List<MentorIncomingRequestResponse> aiIncoming = requestService.getIncomingRequestsForMentor(aiMentorDetails);
        assertEquals(1, aiIncoming.size());
        assertEquals("NeuroQuery - Enterprise AI Assistant", aiIncoming.get(0).getIdeaTitle());
        assertEquals("Alex Student", aiIncoming.get(0).getStudentName());

        // Web Dev Mentor queries incoming requests
        when(mentorProfileRepository.findByUserIdAndIsDeletedFalse(webDevMentorUser.getId()))
                .thenReturn(Optional.of(webDevMentorProfile));
        when(mentorshipRequestRepository.findByMentorIdAndIsDeletedFalseOrderByCreatedAtDesc(webDevMentorProfile.getId()))
                .thenReturn(List.of());

        List<MentorIncomingRequestResponse> webDevIncoming = requestService.getIncomingRequestsForMentor(webDevMentorDetails);
        assertEquals(0, webDevIncoming.size(), "Web Dev mentor should not see requests assigned to AI mentor");
    }

    @Test
    @DisplayName("Authorization: Unauthorized mentor cannot respond to another mentor's request")
    void testUnauthorizedMentorCannotRespondToOtherMentorRequest() {
        MentorshipRequest request = MentorshipRequest.builder()
                .idea(aiStartupIdea)
                .student(studentUser)
                .mentor(aiMentorProfile)
                .requestedGuidance("Need assistance evaluating LLM latency")
                .status(MentorshipRequestStatus.PENDING)
                .build();
        request.setId(UUID.randomUUID());

        when(mentorshipRequestRepository.findById(request.getId())).thenReturn(Optional.of(request));

        MentorshipRequestDecisionDto decision = new MentorshipRequestDecisionDto();
        decision.setStatus(MentorshipRequestStatus.ACCEPTED);
        decision.setResponseNote("I accept");

        // Web Dev mentor attempts to accept AI mentor's request -> must throw FORBIDDEN (403)
        ApiException ex = assertThrows(ApiException.class, () ->
                requestService.respondToRequest(request.getId(), decision, webDevMentorDetails)
        );
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatus());
        assertTrue(ex.getMessage().contains("not authorized"));
    }

    @Test
    @DisplayName("Decision Flow: Assigned mentor can accept request and update database status")
    void testAssignedMentorCanAcceptRequest() {
        MentorshipRequest request = MentorshipRequest.builder()
                .idea(aiStartupIdea)
                .student(studentUser)
                .mentor(aiMentorProfile)
                .requestedGuidance("Need assistance evaluating LLM latency")
                .status(MentorshipRequestStatus.PENDING)
                .build();
        request.setId(UUID.randomUUID());
        request.setCreatedAt(LocalDateTime.now());

        when(mentorshipRequestRepository.findById(request.getId())).thenReturn(Optional.of(request));
        when(mentorshipRequestRepository.save(any(MentorshipRequest.class))).thenAnswer(invocation -> invocation.getArgument(0));

        MentorshipRequestDecisionDto decision = new MentorshipRequestDecisionDto();
        decision.setStatus(MentorshipRequestStatus.ACCEPTED);
        decision.setResponseNote("Happy to help review your LLM inference pipeline.");

        MentorshipRequestResponse response = requestService.respondToRequest(request.getId(), decision, aiMentorDetails);

        assertNotNull(response);
        assertEquals(MentorshipRequestStatus.ACCEPTED, response.getStatus());
        assertEquals("Happy to help review your LLM inference pipeline.", response.getResponseNote());
        assertEquals(MentorshipRequestStatus.ACCEPTED, request.getStatus());
    }
}
