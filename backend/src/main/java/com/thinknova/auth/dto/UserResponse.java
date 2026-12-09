package com.thinknova.auth.dto;

import com.thinknova.enums.RoleType;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Data Transfer Object representing user info returned to client.
 */
@Data
public class UserResponse {
    private UUID id;
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private RoleType role;
    private String profileImage;
    private boolean isActive;
    private boolean emailVerified;
    private LocalDateTime lastLogin;
}
