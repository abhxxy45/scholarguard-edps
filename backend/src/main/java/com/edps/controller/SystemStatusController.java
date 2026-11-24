package com.edps.controller;

import com.edps.config.SecurityConfig;
import com.edps.dto.SystemStatusResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;
import java.time.Instant;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Health & Architecture Status REST Controller for EDPS.
 * Provides live verification that backend is operating and properly bound to 'edps' MySQL database.
 */
@RestController
@RequestMapping("/api/status")
public class SystemStatusController {

    @Autowired(required = false)
    private DataSource dataSource;

    @GetMapping
    public ResponseEntity<SystemStatusResponse> getSystemStatus() {
        boolean dbConnected = false;
        String activeDbName = "unknown";

        if (dataSource != null) {
            try (Connection conn = dataSource.getConnection();
                 Statement stmt = conn.createStatement();
                 ResultSet rs = stmt.executeQuery("SELECT DATABASE()")) {
                if (rs.next()) {
                    activeDbName = rs.getString(1);
                    dbConnected = "edps".equalsIgnoreCase(activeDbName);
                }
            } catch (Exception e) {
                activeDbName = "Connection Error: " + e.getMessage();
                dbConnected = false;
            }
        }

        Map<String, String> components = new LinkedHashMap<>();
        components.put("Frontend", "React.js (Tailwind CSS, Bootstrap, Axios, Chart.js)");
        components.put("Backend", "Spring Boot 2.7.18 (REST API, Spring Security, JPA/Hibernate)");
        components.put("Database", "MySQL (Isolated 'edps' Schema)");
        components.put("MachineLearning", "Python Scikit-Learn Pipeline (Prepared)");

        SystemStatusResponse response = new SystemStatusResponse(
                "ONLINE",
                "Early Dropout Prediction System (EDPS)",
                "0.0.1-SNAPSHOT",
                activeDbName,
                dbConnected,
                Arrays.asList(SecurityConfig.ROLE_ADMIN, SecurityConfig.ROLE_FACULTY, SecurityConfig.ROLE_STUDENT),
                components,
                Instant.now().toString()
        );

        return ResponseEntity.ok(response);
    }
}
