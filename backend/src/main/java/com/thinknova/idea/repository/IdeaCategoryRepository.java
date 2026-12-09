package com.thinknova.idea.repository;

import com.thinknova.idea.entity.IdeaCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

/**
 * Spring Data Repository for IdeaCategory Entity operations.
 */
@Repository
public interface IdeaCategoryRepository extends JpaRepository<IdeaCategory, UUID> {
    Optional<IdeaCategory> findByNameIgnoreCase(String name);
}
