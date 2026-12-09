package com.thinknova.mentor.repository;

import com.thinknova.enums.MentorshipSessionStatus;
import com.thinknova.mentor.entity.MentorshipSession;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MentorshipSessionRepository extends JpaRepository<MentorshipSession, UUID> {

    Optional<MentorshipSession> findByRequestIdAndIsDeletedFalse(UUID requestId);

    @Query("SELECT s FROM MentorshipSession s WHERE s.mentor.user.id = :userId " +
           "AND s.isDeleted = false ORDER BY s.startTime DESC")
    List<MentorshipSession> findByMentorUserId(@Param("userId") UUID userId);

    @Query("SELECT s FROM MentorshipSession s WHERE s.student.id = :studentId " +
           "AND s.isDeleted = false ORDER BY s.startTime DESC")
    List<MentorshipSession> findByStudentId(@Param("studentId") UUID studentId);

    @Query("SELECT COUNT(s) > 0 FROM MentorshipSession s WHERE s.mentor.id = :mentorId " +
           "AND s.isDeleted = false AND s.status = 'CONFIRMED' " +
           "AND ((s.startTime < :endTime AND s.endTime > :startTime))")
    boolean existsOverlappingMentorSession(
            @Param("mentorId") UUID mentorId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    @Query("SELECT COUNT(s) > 0 FROM MentorshipSession s WHERE s.student.id = :studentId " +
           "AND s.isDeleted = false AND s.status = 'CONFIRMED' " +
           "AND ((s.startTime < :endTime AND s.endTime > :startTime))")
    boolean existsOverlappingStudentSession(
            @Param("studentId") UUID studentId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    long countByIsDeletedFalse();

    long countByStatusAndIsDeletedFalse(MentorshipSessionStatus status);

    @Query("SELECT s FROM MentorshipSession s WHERE s.isDeleted = false " +
           "AND (:status IS NULL OR s.status = :status) " +
           "AND (:search IS NULL OR LOWER(s.request.idea.title) LIKE :search " +
           "     OR LOWER(s.student.firstName) LIKE :search " +
           "     OR LOWER(s.student.lastName) LIKE :search " +
           "     OR LOWER(s.student.email) LIKE :search " +
           "     OR LOWER(s.mentor.user.firstName) LIKE :search " +
           "     OR LOWER(s.mentor.user.lastName) LIKE :search " +
           "     OR LOWER(s.mentor.user.email) LIKE :search)")
    Page<MentorshipSession> searchSessionsForAdmin(
            @Param("status") MentorshipSessionStatus status,
            @Param("search") String search,
            Pageable pageable);
}
