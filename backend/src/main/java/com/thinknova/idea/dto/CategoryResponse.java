package com.thinknova.idea.dto;

import lombok.Data;
import java.util.UUID;

/**
 * Data Transfer Object representing category details in responses.
 */
@Data
public class CategoryResponse {
    private UUID id;
    private String name;
}
