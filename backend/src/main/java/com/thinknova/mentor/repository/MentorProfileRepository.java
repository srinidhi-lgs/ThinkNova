package com.thinknova.mentor.repository;

import com.thinknova.enums.AlumniVerificationStatus;
import com.thinknova.mentor.entity.MentorProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MentorProfileRepository extends JpaRepository<MentorProfile, UUID> {

    List<MentorProfile> findByAvailableForMentoringTrueAndIsDeletedFalse();

    List<MentorProfile> findByIndustryDomainIgnoreCaseAndAvailableForMentoringTrueAndIsDeletedFalse(String industryDomain);

    Optional<MentorProfile> findByUserIdAndIsDeletedFalse(UUID userId);

    boolean existsByUserIdAndIsDeletedFalse(UUID userId);

    @Query("SELECT m FROM MentorProfile m WHERE m.isDeleted = false AND m.availableForMentoring = true AND m.verificationStatus = com.thinknova.enums.AlumniVerificationStatus.VERIFIED AND m.user.isActive = true")
    List<MentorProfile> findAllActiveMentors();

    List<MentorProfile> findByVerificationStatusAndIsDeletedFalseOrderByCreatedAtDesc(AlumniVerificationStatus verificationStatus);

    List<MentorProfile> findAllByIsDeletedFalseOrderByCreatedAtDesc();

    long countByVerificationStatusAndIsDeletedFalse(AlumniVerificationStatus verificationStatus);

    long countByIsDeletedFalse();
}
