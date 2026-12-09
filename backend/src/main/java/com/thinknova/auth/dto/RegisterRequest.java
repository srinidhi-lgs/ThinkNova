package com.thinknova.auth.dto;

import com.thinknova.common.validation.StrongPassword;
import com.thinknova.common.validation.UniqueEmail;
import com.thinknova.common.validation.ValidPhone;
import com.thinknova.enums.RoleType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * Data Transfer Object for user registration.
 */
@Data
public class RegisterRequest {

    @NotBlank(message = "First name is required")
    @Size(max = 100, message = "First name must not exceed 100 characters")
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(max = 100, message = "Last name must not exceed 100 characters")
    private String lastName;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    @Size(max = 255, message = "Email must not exceed 255 characters")
    @UniqueEmail(message = "Email is already in use")
    private String email;

    @ValidPhone(message = "Invalid phone number format. Must start with '+' followed by 7-15 digits")
    private String phoneNumber;

    @NotBlank(message = "Password is required")
    @StrongPassword
    private String password;

    @NotNull(message = "Role type is required")
    private RoleType roleType;
}
