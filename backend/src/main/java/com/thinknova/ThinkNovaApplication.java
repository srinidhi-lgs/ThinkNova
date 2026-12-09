package com.thinknova;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/**
 * Main application entrypoint for the ThinkNova Startup Incubation Platform.
 * Enables JPA Auditing to automatically manage audit metadata like creation and modification times/users.
 */
@SpringBootApplication
@EnableJpaAuditing
public class ThinkNovaApplication {

    public static void main(String[] args) {
        SpringApplication.run(ThinkNovaApplication.class, args);
    }
}
