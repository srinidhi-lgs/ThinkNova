package com.thinknova.idea.repository;

import com.thinknova.idea.entity.IdeaAnalysis;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

/**
 * Spring Data JPA repository for IdeaAnalysis entity.
 */
@Repository
public interface IdeaAnalysisRepository extends JpaRepository<IdeaAnalysis, UUID> {

    Optional<IdeaAnalysis> findTopByIdeaIdAndIsDeletedFalseOrderByCreatedAtDesc(UUID ideaId);

    long countByIsDeletedFalse();

    boolean existsByIdeaIdAndIsDeletedFalse(UUID ideaId);
}
