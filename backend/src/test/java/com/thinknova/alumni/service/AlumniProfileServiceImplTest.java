package com.thinknova.alumni.service;

import com.thinknova.alumni.dto.AlumniProfileDto;
import com.thinknova.alumni.dto.AlumniVerificationRequest;
import com.thinknova.alumni.service.impl.AlumniProfileServiceImpl;
import com.thinknova.auth.entity.Role;
import com.thinknova.auth.entity.User;
import com.thinknova.auth.repository.UserRepository;
import com.thinknova.enums.AlumniVerificationStatus;
import com.thinknova.enums.RoleType;
import com.thinknova.exception.ApiException;
import com.thinknova.mentor.entity.MentorProfile;
import com.thinknova.mentor.repository.MentorProfileRepository;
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
class AlumniProfileServiceImplTest {

    @Mock
    private MentorProfileRepository mentorProfileRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private AlumniProfileServiceImpl alumniProfileService;

    private User alumniUser;
    private Role alumniRole;
    private CustomUserDetails userDetails;

    @BeforeEach
    void setUp() {
        alumniRole = Role.builder()
                .name(RoleType.ALUMNI)
                .build();
        alumniRole.setId(UUID.randomUUID());

        alumniUser = User.builder()
                .firstName("Elena")
                .lastName("Rostova")
                .email("elena@example.com")
                .role(alumniRole)
                .isActive(true)
                .build();
        alumniUser.setId(UUID.randomUUID());

        userDetails = new CustomUserDetails(alumniUser);
    }

    @Test
    @DisplayName("Create new alumni profile defaults to PENDING verification status")
    void createNewProfile_DefaultsToPendingStatus() {
        when(userRepository.findById(alumniUser.getId())).thenReturn(Optional.of(alumniUser));
        when(mentorProfileRepository.findByUserIdAndIsDeletedFalse(alumniUser.getId())).thenReturn(Optional.empty());
        when(mentorProfileRepository.save(any(MentorProfile.class))).thenAnswer(invocation -> {
            MentorProfile saved = invocation.getArgument(0);
            saved.setId(UUID.randomUUID());
            return saved;
        });

        AlumniProfileDto requestDto = AlumniProfileDto.builder()
                .firstName("Elena")
                .lastName("Rostova")
                .headline("CISO & Security Advisor")
                .company("DefendGrid")
                .jobTitle("Chief Information Security Officer")
                .industryDomain("Cybersecurity")
                .yearsOfExperience(10)
                .degree("B.S. Information Systems")
                .graduationYear(2014)
                .bio("10+ years in zero trust architectures.")
                .skills(List.of("Zero Trust", "Cloud Security"))
                .expertiseAreas(List.of("Security Architecture", "SOC2"))
                .availableForMentoring(true)
                .maxActiveMentees(3)
                .linkedinUrl("https://linkedin.com/in/elenarostova")
                .build();

        AlumniProfileDto result = alumniProfileService.createOrUpdateMyProfile(requestDto, userDetails);

        assertNotNull(result);
        assertEquals(AlumniVerificationStatus.PENDING, result.getVerificationStatus());
        assertEquals("DefendGrid", result.getCompany());
        assertEquals("Chief Information Security Officer", result.getJobTitle());
        assertEquals(2014, result.getGraduationYear());
        assertTrue(result.isAvailableForMentoring());
        verify(mentorProfileRepository, times(1)).save(any(MentorProfile.class));
    }

    @Test
    @DisplayName("Admin verifies alumni profile and updates status to VERIFIED with notes")
    void adminVerifiesAlumni_UpdatesStatusToVerified() {
        UUID mentorId = UUID.randomUUID();
        MentorProfile existingProfile = MentorProfile.builder()
                .user(alumniUser)
                .headline("CISO")
                .company("DefendGrid")
                .jobTitle("CISO")
                .industryDomain("Cybersecurity")
                .verificationStatus(AlumniVerificationStatus.PENDING)
                .availableForMentoring(true)
                .build();
        existingProfile.setId(mentorId);

        when(mentorProfileRepository.findById(mentorId)).thenReturn(Optional.of(existingProfile));
        when(mentorProfileRepository.save(any(MentorProfile.class))).thenAnswer(invocation -> invocation.getArgument(0));

        User adminUser = User.builder()
                .firstName("Admin")
                .lastName("User")
                .email("admin@thinknova.edu")
                .build();
        CustomUserDetails adminDetails = new CustomUserDetails(adminUser);

        AlumniVerificationRequest request = AlumniVerificationRequest.builder()
                .status(AlumniVerificationStatus.VERIFIED)
                .notes("Credentials and alumni graduation verified with registrar.")
                .build();

        AlumniProfileDto result = alumniProfileService.verifyAlumniProfile(mentorId, request, adminDetails);

        assertNotNull(result);
        assertEquals(AlumniVerificationStatus.VERIFIED, result.getVerificationStatus());
        assertEquals("Credentials and alumni graduation verified with registrar.", result.getVerificationNotes());
        assertEquals("admin@thinknova.edu", result.getVerifiedBy());
        assertNotNull(result.getVerifiedAt());
    }

    @Test
    @DisplayName("Admin rejects alumni profile and records review notes")
    void adminRejectsAlumni_UpdatesStatusToRejected() {
        UUID mentorId = UUID.randomUUID();
        MentorProfile existingProfile = MentorProfile.builder()
                .user(alumniUser)
                .headline("Applicant")
                .company("Unknown")
                .jobTitle("Unknown")
                .industryDomain("Tech")
                .verificationStatus(AlumniVerificationStatus.PENDING)
                .build();
        existingProfile.setId(mentorId);

        when(mentorProfileRepository.findById(mentorId)).thenReturn(Optional.of(existingProfile));
        when(mentorProfileRepository.save(any(MentorProfile.class))).thenAnswer(invocation -> invocation.getArgument(0));

        User adminUser = User.builder()
                .firstName("Admin")
                .lastName("User")
                .email("admin@thinknova.edu")
                .build();
        CustomUserDetails adminDetails = new CustomUserDetails(adminUser);

        AlumniVerificationRequest request = AlumniVerificationRequest.builder()
                .status(AlumniVerificationStatus.REJECTED)
                .notes("Please provide valid graduation year and LinkedIn link.")
                .build();

        AlumniProfileDto result = alumniProfileService.verifyAlumniProfile(mentorId, request, adminDetails);

        assertNotNull(result);
        assertEquals(AlumniVerificationStatus.REJECTED, result.getVerificationStatus());
        assertEquals("Please provide valid graduation year and LinkedIn link.", result.getVerificationNotes());
    }

    @Test
    @DisplayName("Resubmitting a previously rejected profile resets status to PENDING for re-review")
    void resubmittingRejectedProfile_ResetsStatusToPending() {
        MentorProfile existingProfile = MentorProfile.builder()
                .user(alumniUser)
                .headline("Previous headline")
                .company("DefendGrid")
                .jobTitle("Analyst")
                .industryDomain("Cybersecurity")
                .verificationStatus(AlumniVerificationStatus.REJECTED)
                .build();
        existingProfile.setId(UUID.randomUUID());

        when(userRepository.findById(alumniUser.getId())).thenReturn(Optional.of(alumniUser));
        when(mentorProfileRepository.findByUserIdAndIsDeletedFalse(alumniUser.getId())).thenReturn(Optional.of(existingProfile));
        when(mentorProfileRepository.save(any(MentorProfile.class))).thenAnswer(invocation -> invocation.getArgument(0));

        AlumniProfileDto updateDto = AlumniProfileDto.builder()
                .firstName("Elena")
                .lastName("Rostova")
                .headline("Updated CISO credentials")
                .company("DefendGrid")
                .jobTitle("Chief Information Security Officer")
                .industryDomain("Cybersecurity")
                .yearsOfExperience(12)
                .bio("Updated comprehensive bio.")
                .skills(List.of("Zero Trust"))
                .expertiseAreas(List.of("Security Architecture"))
                .availableForMentoring(true)
                .build();

        AlumniProfileDto result = alumniProfileService.createOrUpdateMyProfile(updateDto, userDetails);

        assertEquals(AlumniVerificationStatus.PENDING, result.getVerificationStatus());
        assertTrue(result.getVerificationNotes().contains("Resubmitted by alumni"));
    }
}
