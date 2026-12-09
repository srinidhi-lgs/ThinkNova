package com.thinknova.common.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.util.regex.Pattern;

/**
 * Constraint validator for @ValidPhone checking digits length and plus sign.
 */
public class PhoneValidator implements ConstraintValidator<ValidPhone, String> {

    // E.164 phone standard matching: + followed by 7-15 digits
    private static final String PHONE_PATTERN = "^\\+[1-9]\\d{6,14}$";

    private static final Pattern pattern = Pattern.compile(PHONE_PATTERN);

    @Override
    public boolean isValid(String phoneNumber, ConstraintValidatorContext context) {
        if (phoneNumber == null || phoneNumber.isBlank()) {
            return true; // Optional field validator, use @NotNull/@NotBlank for required fields
        }
        return pattern.matcher(phoneNumber).matches();
    }
}
