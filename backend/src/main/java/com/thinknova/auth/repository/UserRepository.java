package com.thinknova.auth.repository;

import com.thinknova.auth.entity.User;
import com.thinknova.enums.RoleType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

/**
 * Spring Data Repository for User Entity operations.
 */
@Repository
public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    boolean existsByPhoneNumber(String phoneNumber);

    long countByRoleNameAndIsDeletedFalse(RoleType roleName);
    long countByRoleNameAndIsActiveTrueAndIsDeletedFalse(RoleType roleName);

    @Query("SELECT u FROM User u WHERE u.isDeleted = false " +
            "AND (:role IS NULL OR u.role.name = :role) " +
            "AND (:search IS NULL OR LOWER(u.firstName) LIKE :search " +
            "     OR LOWER(u.lastName) LIKE :search " +
            "     OR LOWER(u.email) LIKE :search) " +
            "AND (:isActive IS NULL OR u.isActive = :isActive)")
    Page<User> searchUsersForAdmin(
            @Param("role") RoleType role,
            @Param("search") String search,
            @Param("isActive") Boolean isActive,
            Pageable pageable);
}
