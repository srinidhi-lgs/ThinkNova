package com.thinknova.enums;

/**
 * Verification status for Alumni Mentor profiles.
 * New alumni start as PENDING and require college admin verification
 * before appearing in student mentor recommendations.
 */
public enum AlumniVerificationStatus {
    PENDING,
    VERIFIED,
    REJECTED
}
