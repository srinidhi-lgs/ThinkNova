package com.thinknova.alumni.service;

import com.thinknova.alumni.dto.AlumniProfileDto;
import com.thinknova.alumni.dto.AlumniVerificationRequest;
import com.thinknova.enums.AlumniVerificationStatus;
import com.thinknova.security.CustomUserDetails;

import java.util.List;
import java.util.UUID;

/**
 * Service interface for Alumni Mentor Profile management and admin verification.
 */
public interface AlumniProfileService {

    /**
     * Retrieves the profile of the currently authenticated alumni.
     */
    AlumniProfileDto getMyProfile(CustomUserDetails currentUser);

    /**
     * Creates or updates the profile of the currently authenticated alumni.
     */
    AlumniProfileDto createOrUpdateMyProfile(AlumniProfileDto dto, CustomUserDetails currentUser);

    /**
     * Retrieves an alumni profile by mentor ID.
     */
    AlumniProfileDto getProfileById(UUID mentorId);

    /**
     * Retrieves alumni profiles for administrative verification review.
     */
    List<AlumniProfileDto> getProfilesForAdmin(AlumniVerificationStatus status);

    /**
     * Performs verification decision on an alumni profile.
     */
    AlumniProfileDto verifyAlumniProfile(UUID mentorId, AlumniVerificationRequest request, CustomUserDetails adminUser);
}
