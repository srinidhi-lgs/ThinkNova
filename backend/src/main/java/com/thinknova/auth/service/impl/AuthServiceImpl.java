package com.thinknova.auth.service.impl;

import com.thinknova.auth.dto.ForgotPasswordRequest;
import com.thinknova.auth.dto.LoginRequest;
import com.thinknova.auth.dto.RegisterRequest;
import com.thinknova.auth.dto.ResetPasswordRequest;
import com.thinknova.auth.dto.TokenRefreshRequest;
import com.thinknova.auth.dto.TokenResponse;
import com.thinknova.auth.dto.UserResponse;
import com.thinknova.auth.entity.RefreshToken;
import com.thinknova.auth.entity.Role;
import com.thinknova.auth.entity.User;
import com.thinknova.auth.mapper.UserMapper;
import com.thinknova.auth.repository.RefreshTokenRepository;
import com.thinknova.auth.repository.RoleRepository;
import com.thinknova.auth.repository.UserRepository;
import com.thinknova.auth.service.AuthService;
import com.thinknova.exception.ApiException;
import com.thinknova.security.CustomUserDetails;
import com.thinknova.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Implementation of AuthService.
 * Handles database operations for registrations, logins, tokens, and password reset structures.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final UserMapper userMapper;

    @Value("${app.jwt.refresh-expiration-ms}")
    private long refreshExpirationMs;

    @Override
    @Transactional
    public TokenResponse register(RegisterRequest request) {
        log.info("Registering new user with email: {}", request.getEmail());
        
        Role role = roleRepository.findByName(request.getRoleType())
                .orElseThrow(() -> new ApiException("Selected role is not configured in the system", HttpStatus.BAD_REQUEST));

        User user = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .phoneNumber(request.getPhoneNumber())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .isActive(true)
                .emailVerified(false)
                .build();

        user = userRepository.save(user);

        // Auto-login upon registration
        return authenticateUser(user);
    }

    @Override
    @Transactional
    public TokenResponse login(LoginRequest request) {
        log.info("Authenticating user with email: {}", request.getEmail());
        
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        
        User user = userDetails.getUser();
        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);

        return authenticateUser(user);
    }

    @Override
    @Transactional
    public TokenResponse refresh(TokenRefreshRequest request) {
        String tokenStr = request.getRefreshToken();
        log.info("Refreshing token with refresh token");

        RefreshToken refreshToken = refreshTokenRepository.findByToken(tokenStr)
                .orElseThrow(() -> new ApiException("Invalid refresh token", HttpStatus.UNAUTHORIZED));

        if (refreshToken.getExpiryDate().isBefore(LocalDateTime.now())) {
            refreshTokenRepository.delete(refreshToken);
            throw new ApiException("Refresh token has expired. Please log in again.", HttpStatus.UNAUTHORIZED);
        }

        User user = refreshToken.getUser();
        
        // Rotate refresh token
        refreshTokenRepository.delete(refreshToken);
        
        return authenticateUser(user);
    }

    @Override
    @Transactional
    public void logout(String refreshTokenValue) {
        refreshTokenRepository.findByToken(refreshTokenValue)
                .ifPresent(refreshToken -> {
                    log.info("AUDIT - Logout SUCCESS for user: {}", refreshToken.getUser().getEmail());
                    refreshTokenRepository.delete(refreshToken);
                });
    }

    @Override
    public void forgotPassword(ForgotPasswordRequest request) {
        log.info("Placeholder forgotPassword triggered for email: {}", request.getEmail());
        // Structure only
    }

    @Override
    public void resetPassword(ResetPasswordRequest request) {
        log.info("Placeholder resetPassword triggered with token: {}", request.getToken());
        // Structure only
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(CustomUserDetails userDetails) {
        if (userDetails == null) {
            throw new ApiException("User is not authenticated", HttpStatus.UNAUTHORIZED);
        }
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ApiException("User details could not be found", HttpStatus.NOT_FOUND));
        return userMapper.toResponse(user);
    }

    private TokenResponse authenticateUser(User user) {
        CustomUserDetails userDetails = new CustomUserDetails(user);
        
        String accessToken = tokenProvider.generateToken(userDetails);
        String refreshTokenStr = UUID.randomUUID().toString();

        RefreshToken refreshToken = RefreshToken.builder()
                .token(refreshTokenStr)
                .user(user)
                .expiryDate(LocalDateTime.now().plusSeconds(refreshExpirationMs / 1000))
                .build();

        refreshTokenRepository.save(refreshToken);

        return TokenResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshTokenStr)
                .user(userMapper.toResponse(user))
                .build();
    }
}
