package com.thinknova.auth.service;

import com.thinknova.auth.dto.ForgotPasswordRequest;
import com.thinknova.auth.dto.LoginRequest;
import com.thinknova.auth.dto.RegisterRequest;
import com.thinknova.auth.dto.ResetPasswordRequest;
import com.thinknova.auth.dto.TokenRefreshRequest;
import com.thinknova.auth.dto.TokenResponse;
import com.thinknova.auth.dto.UserResponse;
import com.thinknova.security.CustomUserDetails;

/**
 * Service interface managing user authentication and account actions.
 */
public interface AuthService {
    
    TokenResponse register(RegisterRequest request);
    
    TokenResponse login(LoginRequest request);
    
    TokenResponse refresh(TokenRefreshRequest request);
    
    void logout(String refreshTokenValue);
    
    void forgotPassword(ForgotPasswordRequest request);
    
    void resetPassword(ResetPasswordRequest request);
    
    UserResponse getCurrentUser(CustomUserDetails userDetails);
}
