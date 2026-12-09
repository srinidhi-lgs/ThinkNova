package com.thinknova.auth.service;

import com.thinknova.auth.entity.User;

/**
 * Interface mapping future email verification requirements.
 */
public interface EmailVerificationService {

    /**
     * Send email verification link/token to user.
     *
     * @param user User to verify
     */
    void sendVerificationEmail(User user);

    /**
     * Verify email verification token.
     *
     * @param token Token value
     * @return true if token is valid and verification succeeded
     */
    boolean verifyToken(String token);
}
