package com.thinknova.idea.repository;

import com.thinknova.enums.IdeaStatus;
import com.thinknova.idea.entity.StartupIdea;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

/**
 * Spring Data Repository for StartupIdea Entity operations.
 * Implements JpaSpecificationExecutor to enable dynamic searching, filtering, and paging.
 */
@Repository
public interface StartupIdeaRepository extends JpaRepository<StartupIdea, UUID>, JpaSpecificationExecutor<StartupIdea> {

    boolean existsByStudentIdAndTitleIgnoreCase(UUID studentId, String title);

    boolean existsByStudentIdAndTitleIgnoreCaseAndIdNot(UUID studentId, String title, UUID id);
    
    Optional<StartupIdea> findByIdAndStudentId(UUID id, UUID studentId);

    long countByIsDeletedFalse();

    long countByStatusAndIsDeletedFalse(IdeaStatus status);

    long countByStudentIdAndIsDeletedFalse(UUID studentId);

    @Query("SELECT s FROM StartupIdea s WHERE s.isDeleted = false " +
            "AND (:status IS NULL OR s.status = :status) " +
            "AND (:search IS NULL OR LOWER(s.title) LIKE :search " +
            "     OR LOWER(s.problemStatement) LIKE :search " +
            "     OR LOWER(s.student.firstName) LIKE :search " +
            "     OR LOWER(s.student.lastName) LIKE :search " +
            "     OR LOWER(s.student.email) LIKE :search)")
    Page<StartupIdea> searchIdeasForAdmin(
            @Param("status") IdeaStatus status,
            @Param("search") String search,
            Pageable pageable);
}
