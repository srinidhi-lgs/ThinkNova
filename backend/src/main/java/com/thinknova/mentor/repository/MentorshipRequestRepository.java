package com.thinknova.mentor.repository;

import com.thinknova.enums.MentorshipRequestStatus;
import com.thinknova.mentor.entity.MentorshipRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface MentorshipRequestRepository extends JpaRepository<MentorshipRequest, UUID> {

    List<MentorshipRequest> findByIdeaIdAndIsDeletedFalseOrderByCreatedAtDesc(UUID ideaId);

    List<MentorshipRequest> findByStudentIdAndIsDeletedFalseOrderByCreatedAtDesc(UUID studentId);

    List<MentorshipRequest> findByMentorIdAndIsDeletedFalseOrderByCreatedAtDesc(UUID mentorId);

    @Query("SELECT r FROM MentorshipRequest r WHERE r.mentor.user.id = :userId AND r.isDeleted = false ORDER BY r.createdAt DESC")
    List<MentorshipRequest> findByMentorUserId(@Param("userId") UUID userId);

    boolean existsByIdeaIdAndMentorIdAndStatusInAndIsDeletedFalse(
            UUID ideaId, UUID mentorId, List<MentorshipRequestStatus> statuses);

    long countByIsDeletedFalse();

    long countByStatusAndIsDeletedFalse(MentorshipRequestStatus status);

    @Query("SELECT r FROM MentorshipRequest r WHERE r.isDeleted = false " +
           "AND (:status IS NULL OR r.status = :status) " +
           "AND (:search IS NULL OR LOWER(r.idea.title) LIKE :search " +
           "     OR LOWER(r.student.firstName) LIKE :search " +
           "     OR LOWER(r.student.lastName) LIKE :search " +
           "     OR LOWER(r.student.email) LIKE :search " +
           "     OR LOWER(r.mentor.user.firstName) LIKE :search " +
           "     OR LOWER(r.mentor.user.lastName) LIKE :search " +
           "     OR LOWER(r.mentor.user.email) LIKE :search)")
    Page<MentorshipRequest> searchRequestsForAdmin(
            @Param("status") MentorshipRequestStatus status,
            @Param("search") String search,
            Pageable pageable);
}
