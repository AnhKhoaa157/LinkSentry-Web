package com.lyanhkhoa.linksentry.health;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Runs one real query so a scheduled caller both checks and exercises the database.
 *
 * <p>Kept apart from {@link HealthController}, which must stay free of database
 * access. The free database plan pauses a project that sees little activity; the
 * {@code keep-alive} workflow calls this endpoint daily to provide some.
 */
@RestController
@RequestMapping("/api/v1/health/database")
@Tag(name = "Health", description = "Service availability")
public class DatabaseHealthController {

    private static final String SERVICE_NAME = "linksentry-database";

    private final JdbcTemplate jdbcTemplate;

    public DatabaseHealthController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping
    @Operation(summary = "Report that the database is answering queries")
    public ResponseEntity<HealthResponse> database() {
        try {
            jdbcTemplate.queryForObject("SELECT 1", Integer.class);
            return ResponseEntity.ok(new HealthResponse("UP", SERVICE_NAME));
        } catch (DataAccessException exception) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(new HealthResponse("DOWN", SERVICE_NAME));
        }
    }
}
