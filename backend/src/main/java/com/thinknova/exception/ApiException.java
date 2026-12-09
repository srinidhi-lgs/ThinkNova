package com.thinknova.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

/**
 * Standard runtime exception for custom business rules or API level issues.
 */
@Getter
public class ApiException extends RuntimeException {

    private final HttpStatus status;

    public ApiException(String message) {
        super(message);
        this.status = HttpStatus.BAD_REQUEST;
    }

    public ApiException(String message, HttpStatus status) {
        super(message);
        this.status = status;
    }
}
