package com.thinknova.admin.service;

import com.thinknova.admin.dto.*;
import com.thinknova.admin.service.impl.AdminDashboardServiceImpl;
import com.thinknova.auth.entity.Role;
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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminDashboardServiceImplTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private MentorProfileRepository mentorProfileRepository;

    @Mock
    private StartupIdeaRepository startupIdeaRepository;

    @Mock
    private IdeaAnalysisRepository ideaAnalysisRepository;

    @Mock
    private MentorshipRequestRepository mentorshipRequestRepository;

    @Mock
    private MentorshipSessionRepository mentorshipSessionRepository;

    @InjectMocks
    private AdminDashboardServiceImpl adminDashboardService;

    private User studentUser;
    private User alumniUser;
    private User adminUserEntity;
    private CustomUserDetails adminUserDetails;

    @BeforeEach
    void setUp() {
        Role studentRole = Role.builder().name(RoleType.STUDENT).build();
        studentRole.setId(UUID.randomUUID());

        Role alumniRole = Role.builder().name(RoleType.ALUMNI).build();
        alumniRole.setId(UUID.randomUUID());

        Role adminRole = Role.builder().name(RoleType.ADMIN).build();
        adminRole.setId(UUID.randomUUID());

        studentUser = User.builder()
                .firstName("Alice")
                .lastName("Smith")
                .email("alice@student.edu")
                .role(studentRole)
                .isActive(true)
                .build();
        studentUser.setId(UUID.randomUUID());

        alumniUser = User.builder()
                .firstName("Bob")
                .lastName("Jones")
                .email("bob@alumni.edu")
                .role(alumniRole)
                .isActive(true)
                .build();
        alumniUser.setId(UUID.randomUUID());

        adminUserEntity = User.builder()
                .firstName("Admin")
                .lastName("User")
                .email("admin@thinknova.edu")
                .role(adminRole)
                .isActive(true)
                .build();
        adminUserEntity.setId(UUID.randomUUID());

        adminUserDetails = new CustomUserDetails(adminUserEntity);
    }

    @Test
    @DisplayName("getOverviewStats should aggregate platform statistics from repositories")
    void testGetOverviewStats() {
        when(userRepository.countByRoleNameAndIsDeletedFalse(RoleType.STUDENT)).thenReturn(25L);
        when(userRepository.countByRoleNameAndIsDeletedFalse(RoleType.ALUMNI)).thenReturn(10L);
        when(userRepository.countByRoleNameAndIsActiveTrueAndIsDeletedFalse(RoleType.STUDENT)).thenReturn(24L);
        when(userRepository.countByRoleNameAndIsActiveTrueAndIsDeletedFalse(RoleType.ALUMNI)).thenReturn(9L);

        when(mentorProfileRepository.countByVerificationStatusAndIsDeletedFalse(AlumniVerificationStatus.PENDING)).thenReturn(3L);
        when(mentorProfileRepository.countByVerificationStatusAndIsDeletedFalse(AlumniVerificationStatus.VERIFIED)).thenReturn(6L);
        when(mentorProfileRepository.countByVerificationStatusAndIsDeletedFalse(AlumniVerificationStatus.REJECTED)).thenReturn(1L);

        when(startupIdeaRepository.countByIsDeletedFalse()).thenReturn(15L);
        when(startupIdeaRepository.countByStatusAndIsDeletedFalse(IdeaStatus.DRAFT)).thenReturn(2L);
        when(startupIdeaRepository.countByStatusAndIsDeletedFalse(IdeaStatus.SUBMITTED)).thenReturn(5L);
        when(startupIdeaRepository.countByStatusAndIsDeletedFalse(IdeaStatus.UNDER_REVIEW)).thenReturn(3L);
        when(startupIdeaRepository.countByStatusAndIsDeletedFalse(IdeaStatus.APPROVED)).thenReturn(4L);
        when(startupIdeaRepository.countByStatusAndIsDeletedFalse(IdeaStatus.REJECTED)).thenReturn(1L);

        when(ideaAnalysisRepository.countByIsDeletedFalse()).thenReturn(12L);

        when(mentorshipRequestRepository.countByIsDeletedFalse()).thenReturn(8L);
        when(mentorshipRequestRepository.countByStatusAndIsDeletedFalse(MentorshipRequestStatus.PENDING)).thenReturn(2L);
        when(mentorshipRequestRepository.countByStatusAndIsDeletedFalse(MentorshipRequestStatus.ACCEPTED)).thenReturn(4L);
        when(mentorshipRequestRepository.countByStatusAndIsDeletedFalse(MentorshipRequestStatus.REJECTED)).thenReturn(1L);
        when(mentorshipRequestRepository.countByStatusAndIsDeletedFalse(MentorshipRequestStatus.COMPLETED)).thenReturn(1L);

        when(mentorshipSessionRepository.countByIsDeletedFalse()).thenReturn(5L);
        when(mentorshipSessionRepository.countByStatusAndIsDeletedFalse(MentorshipSessionStatus.CONFIRMED)).thenReturn(3L);
        when(mentorshipSessionRepository.countByStatusAndIsDeletedFalse(MentorshipSessionStatus.COMPLETED)).thenReturn(2L);
        when(mentorshipSessionRepository.countByStatusAndIsDeletedFalse(MentorshipSessionStatus.CANCELLED)).thenReturn(0L);

        AdminOverviewDto stats = adminDashboardService.getOverviewStats();

        assertNotNull(stats);
        assertEquals(25L, stats.getTotalStudents());
        assertEquals(10L, stats.getTotalAlumni());
        assertEquals(3L, stats.getPendingAlumniVerifications());
        assertEquals(6L, stats.getVerifiedAlumni());
        assertEquals(1L, stats.getRejectedAlumni());
        assertEquals(15L, stats.getTotalStartupIdeas());
        assertEquals(12L, stats.getTotalAiEvaluations());
        assertEquals(8L, stats.getTotalMentorshipRequests());
        assertEquals(5L, stats.getTotalBookedSessions());
    }

    @Test
    @DisplayName("getUsers should paginate and map student and alumni details")
    void testGetUsers() {
        Pageable pageable = PageRequest.of(0, 10);
        Page<User> page = new PageImpl<>(List.of(studentUser, alumniUser), pageable, 2);

        when(userRepository.searchUsersForAdmin(isNull(), isNull(), isNull(), any(Pageable.class)))
                .thenReturn(page);
        when(startupIdeaRepository.countByStudentIdAndIsDeletedFalse(studentUser.getId())).thenReturn(3L);

        MentorProfile mentorProfile = MentorProfile.builder()
                .user(alumniUser)
                .headline("Principal Architect")
                .company("Acme Corp")
                .verificationStatus(AlumniVerificationStatus.VERIFIED)
                .build();
        mentorProfile.setId(UUID.randomUUID());
        when(mentorProfileRepository.findByUserIdAndIsDeletedFalse(alumniUser.getId())).thenReturn(Optional.of(mentorProfile));

        Page<AdminUserDto> result = adminDashboardService.getUsers(null, null, null, pageable);

        assertNotNull(result);
        assertEquals(2, result.getContent().size());

        AdminUserDto studentDto = result.getContent().get(0);
        assertEquals(studentUser.getEmail(), studentDto.getEmail());
        assertEquals(RoleType.STUDENT, studentDto.getRole());
        assertEquals(3L, studentDto.getIdeasCount());

        AdminUserDto alumniDto = result.getContent().get(1);
        assertEquals(alumniUser.getEmail(), alumniDto.getEmail());
        assertEquals(RoleType.ALUMNI, alumniDto.getRole());
        assertEquals("Acme Corp", alumniDto.getCompany());
        assertEquals(AlumniVerificationStatus.VERIFIED, alumniDto.getVerificationStatus());
    }

    @Test
    @DisplayName("updateUserActiveStatus should toggle user active status")
    void testUpdateUserActiveStatus_Success() {
        UUID targetId = studentUser.getId();
        when(userRepository.findById(targetId)).thenReturn(Optional.of(studentUser));
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

        AdminUserDto result = adminDashboardService.updateUserActiveStatus(targetId, false, adminUserDetails);

        assertNotNull(result);
        assertFalse(result.isActive());
        verify(userRepository).save(studentUser);
    }

    @Test
    @DisplayName("updateUserActiveStatus should prevent admin from deactivating self")
    void testUpdateUserActiveStatus_SelfDeactivationPrevented() {
        UUID adminId = adminUserEntity.getId();
        when(userRepository.findById(adminId)).thenReturn(Optional.of(adminUserEntity));

        ApiException ex = assertThrows(ApiException.class, () ->
                adminDashboardService.updateUserActiveStatus(adminId, false, adminUserDetails));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
        assertTrue(ex.getMessage().contains("cannot modify their own account"));
    }

    @Test
    @DisplayName("getStartupIdeas should populate AI evaluation scores when available")
    void testGetStartupIdeas_WithAiAnalysis() {
        StartupIdea idea = StartupIdea.builder()
                .title("EcoRoute")
                .shortDescription("Route optimizer")
                .problemStatement("High emissions")
                .proposedSolution("AI optimization")
                .targetAudience("Logistics companies")
                .industry("CleanTech")
                .status(IdeaStatus.SUBMITTED)
                .student(studentUser)
                .build();
        idea.setId(UUID.randomUUID());

        Page<StartupIdea> page = new PageImpl<>(List.of(idea));
        when(startupIdeaRepository.searchIdeasForAdmin(isNull(), isNull(), any(Pageable.class))).thenReturn(page);

        IdeaAnalysis analysis = IdeaAnalysis.builder()
                .idea(idea)
                .marketDemandScore(80)
                .innovationScore(90)
                .feasibilityScore(70)
                .riskLevel("LOW")
                .summary("Strong market potential")
                .build();
        when(ideaAnalysisRepository.findTopByIdeaIdAndIsDeletedFalseOrderByCreatedAtDesc(idea.getId()))
                .thenReturn(Optional.of(analysis));

        Page<AdminStartupIdeaDto> result = adminDashboardService.getStartupIdeas(null, null, PageRequest.of(0, 10));

        assertNotNull(result);
        assertEquals(1, result.getContent().size());
        AdminStartupIdeaDto dto = result.getContent().get(0);
        assertTrue(dto.isHasAiEvaluation());
        assertEquals(80, dto.getAiOverallScore()); // (80 + 90 + 70) / 3 = 80
        assertEquals("LOW", dto.getAiRiskLevel());
    }
}
