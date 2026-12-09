package com.thinknova.alumni.service.impl;

import com.thinknova.alumni.dto.AlumniProfileDto;
import com.thinknova.alumni.dto.AlumniVerificationRequest;
import com.thinknova.alumni.service.AlumniProfileService;
import com.thinknova.auth.entity.User;
import com.thinknova.auth.repository.UserRepository;
import com.thinknova.enums.AlumniVerificationStatus;
import com.thinknova.enums.RoleType;
import com.thinknova.exception.ApiException;
import com.thinknova.mentor.entity.MentorProfile;
import com.thinknova.mentor.repository.MentorProfileRepository;
import com.thinknova.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Implementation of AlumniProfileService.
 * Handles profile creation, editing, ownership authorization, and college admin verification.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AlumniProfileServiceImpl implements AlumniProfileService {

    private final MentorProfileRepository mentorProfileRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public AlumniProfileDto getMyProfile(CustomUserDetails currentUser) {
        if (currentUser == null) {
            throw new ApiException("Authentication is required", HttpStatus.UNAUTHORIZED);
        }

        Optional<MentorProfile> profileOpt = mentorProfileRepository.findByUserIdAndIsDeletedFalse(currentUser.getId());
        if (profileOpt.isEmpty()) {
            // Return user details with empty profile data so client can easily populate the creation form
            User user = userRepository.findById(currentUser.getId())
                    .orElseThrow(() -> new ApiException("User not found", HttpStatus.NOT_FOUND));

            return AlumniProfileDto.builder()
                    .userId(user.getId())
                    .firstName(user.getFirstName())
                    .lastName(user.getLastName())
                    .email(user.getEmail())
                    .phoneNumber(user.getPhoneNumber())
                    .verificationStatus(AlumniVerificationStatus.PENDING)
                    .availableForMentoring(true)
                    .maxActiveMentees(3)
                    .skills(new ArrayList<>())
                    .expertiseAreas(new ArrayList<>())
                    .build();
        }

        return mapToDto(profileOpt.get());
    }

    @Override
    @Transactional
    public AlumniProfileDto createOrUpdateMyProfile(AlumniProfileDto dto, CustomUserDetails currentUser) {
        if (currentUser == null) {
            throw new ApiException("Authentication is required", HttpStatus.UNAUTHORIZED);
        }

        User user = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ApiException("User not found", HttpStatus.NOT_FOUND));

        // Update user's name if modified in profile
        if (dto.getFirstName() != null && !dto.getFirstName().trim().isEmpty()) {
            user.setFirstName(dto.getFirstName().trim());
        }
        if (dto.getLastName() != null && !dto.getLastName().trim().isEmpty()) {
            user.setLastName(dto.getLastName().trim());
        }
        userRepository.save(user);

        Optional<MentorProfile> existingOpt = mentorProfileRepository.findByUserIdAndIsDeletedFalse(currentUser.getId());

        MentorProfile profile;
        if (existingOpt.isPresent()) {
            profile = existingOpt.get();

            // Ownership check
            if (!profile.getUser().getId().equals(currentUser.getId())) {
                throw new ApiException("You are not authorized to update this profile", HttpStatus.FORBIDDEN);
            }

            // If profile was previously rejected, re-submitting moves it back to PENDING for review
            if (profile.getVerificationStatus() == AlumniVerificationStatus.REJECTED) {
                profile.setVerificationStatus(AlumniVerificationStatus.PENDING);
                profile.setVerificationNotes("Resubmitted by alumni for re-evaluation.");
            }
        } else {
            profile = new MentorProfile();
            profile.setUser(user);
            profile.setVerificationStatus(AlumniVerificationStatus.PENDING);
            profile.setVerificationNotes("Newly submitted profile awaiting college administrator review.");
        }

        // Apply profile fields
        profile.setHeadline(dto.getHeadline());
        profile.setCompany(dto.getCompany());
        profile.setJobTitle(dto.getJobTitle());
        profile.setIndustryDomain(dto.getIndustryDomain());
        profile.setYearsOfExperience(dto.getYearsOfExperience());
        profile.setBio(dto.getBio());
        profile.setSkills(dto.getSkills() != null ? dto.getSkills() : new ArrayList<>());
        profile.setExpertiseAreas(dto.getExpertiseAreas() != null ? dto.getExpertiseAreas() : new ArrayList<>());
        profile.setAvailableForMentoring(dto.isAvailableForMentoring());
        profile.setMaxActiveMentees(dto.getMaxActiveMentees() > 0 ? dto.getMaxActiveMentees() : 3);
        profile.setLinkedinUrl(dto.getLinkedinUrl());
        profile.setDegree(dto.getDegree());
        profile.setGraduationYear(dto.getGraduationYear());

        profile = mentorProfileRepository.save(profile);
        log.info("Alumni profile saved for user: {}, status: {}", user.getEmail(), profile.getVerificationStatus());

        return mapToDto(profile);
    }

    @Override
    @Transactional(readOnly = true)
    public AlumniProfileDto getProfileById(UUID mentorId) {
        MentorProfile profile = mentorProfileRepository.findById(mentorId)
                .orElseThrow(() -> new ApiException("Mentor profile not found", HttpStatus.NOT_FOUND));

        return mapToDto(profile);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AlumniProfileDto> getProfilesForAdmin(AlumniVerificationStatus status) {
        List<MentorProfile> profiles;
        if (status != null) {
            profiles = mentorProfileRepository.findByVerificationStatusAndIsDeletedFalseOrderByCreatedAtDesc(status);
        } else {
            profiles = mentorProfileRepository.findAllByIsDeletedFalseOrderByCreatedAtDesc();
        }

        return profiles.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public AlumniProfileDto verifyAlumniProfile(
            UUID mentorId, AlumniVerificationRequest request, CustomUserDetails adminUser) {

        MentorProfile profile = mentorProfileRepository.findById(mentorId)
                .orElseThrow(() -> new ApiException("Mentor profile not found", HttpStatus.NOT_FOUND));

        profile.setVerificationStatus(request.getStatus());
        profile.setVerificationNotes(request.getNotes());
        profile.setVerifiedAt(LocalDateTime.now());
        profile.setVerifiedBy(adminUser != null ? adminUser.getUsername() : "ADMIN");

        profile = mentorProfileRepository.save(profile);
        log.info("Admin {} updated mentor {} verification status to {}",
                adminUser != null ? adminUser.getUsername() : "ADMIN", mentorId, request.getStatus());

        return mapToDto(profile);
    }

    private AlumniProfileDto mapToDto(MentorProfile profile) {
        User user = profile.getUser();
        return AlumniProfileDto.builder()
                .id(profile.getId())
                .userId(user != null ? user.getId() : null)
                .firstName(user != null ? user.getFirstName() : "")
                .lastName(user != null ? user.getLastName() : "")
                .email(user != null ? user.getEmail() : "")
                .phoneNumber(user != null ? user.getPhoneNumber() : null)
                .headline(profile.getHeadline())
                .company(profile.getCompany())
                .jobTitle(profile.getJobTitle())
                .industryDomain(profile.getIndustryDomain())
                .yearsOfExperience(profile.getYearsOfExperience())
                .bio(profile.getBio())
                .skills(profile.getSkills() != null ? new ArrayList<>(profile.getSkills()) : new ArrayList<>())
                .expertiseAreas(profile.getExpertiseAreas() != null ? new ArrayList<>(profile.getExpertiseAreas()) : new ArrayList<>())
                .availableForMentoring(profile.isAvailableForMentoring())
                .maxActiveMentees(profile.getMaxActiveMentees())
                .linkedinUrl(profile.getLinkedinUrl())
                .degree(profile.getDegree())
                .graduationYear(profile.getGraduationYear())
                .verificationStatus(profile.getVerificationStatus())
                .verificationNotes(profile.getVerificationNotes())
                .verifiedAt(profile.getVerifiedAt())
                .verifiedBy(profile.getVerifiedBy())
                .createdAt(profile.getCreatedAt())
                .updatedAt(profile.getUpdatedAt())
                .build();
    }
}
