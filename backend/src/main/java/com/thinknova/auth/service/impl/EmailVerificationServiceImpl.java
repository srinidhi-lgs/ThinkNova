package com.thinknova.auth.service.impl;

import com.thinknova.auth.entity.User;
import com.thinknova.auth.repository.UserRepository;
import com.thinknova.auth.service.EmailVerificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Placeholder implementation of EmailVerificationService for future development.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EmailVerificationServiceImpl implements EmailVerificationService {

    private final UserRepository userRepository;

    @Override
    public void sendVerificationEmail(User user) {
        log.info("Email Verification: Generating token for user email: {}", user.getEmail());
        // Future logic: generate verification token, save in DB, send email
    }

    @Override
    @Transactional
    public boolean verifyToken(String token) {
        log.info("Email Verification: Verifying token: {}", token);
        // Future logic: lookup token, validate expiry, update user emailVerified = true
        return true;
    }
}
