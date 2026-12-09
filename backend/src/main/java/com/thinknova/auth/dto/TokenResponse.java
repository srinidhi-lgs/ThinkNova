package com.thinknova.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Data Transfer Object containing access/refresh tokens and logged-in user details.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TokenResponse {
    
    @Builder.Default
    private String tokenType = "Bearer";
    
    private String accessToken;
    private String refreshToken;
    private UserResponse user;
}
