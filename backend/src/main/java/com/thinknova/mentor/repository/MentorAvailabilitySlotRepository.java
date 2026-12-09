package com.thinknova.mentor.repository;

import com.thinknova.mentor.entity.MentorAvailabilitySlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface MentorAvailabilitySlotRepository extends JpaRepository<MentorAvailabilitySlot, UUID> {

    @Query("SELECT s FROM MentorAvailabilitySlot s WHERE s.mentor.id = :mentorId " +
           "AND s.isBooked = false AND s.isDeleted = false AND s.startTime >= :now " +
           "ORDER BY s.startTime ASC")
    List<MentorAvailabilitySlot> findAvailableFutureSlots(
            @Param("mentorId") UUID mentorId,
            @Param("now") LocalDateTime now);

    @Query("SELECT s FROM MentorAvailabilitySlot s WHERE s.mentor.id = :mentorId " +
           "AND s.isDeleted = false ORDER BY s.startTime DESC")
    List<MentorAvailabilitySlot> findAllByMentorId(@Param("mentorId") UUID mentorId);

    @Query("SELECT COUNT(s) > 0 FROM MentorAvailabilitySlot s WHERE s.mentor.id = :mentorId " +
           "AND s.isDeleted = false " +
           "AND ((s.startTime < :endTime AND s.endTime > :startTime))")
    boolean existsOverlappingSlot(
            @Param("mentorId") UUID mentorId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);
}
