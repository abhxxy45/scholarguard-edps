package com.edps.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/student")
public class StudentTestController {

    @GetMapping("/dashboard-summary")
    @PreAuthorize("hasAnyRole('STUDENT', 'FACULTY', 'ADMIN')")
    public ResponseEntity<Map<String, Object>> getStudentDashboardSummary(Authentication authentication) {
        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("scope", "STUDENT_SELF_SERVICE_PORTAL");
        summary.put("authenticatedUser", authentication.getName());
        summary.put("authorities", authentication.getAuthorities());
        summary.put("message", "Welcome to Student Portal. Academic progress self-monitoring and guidance recommendations active.");
        summary.put("status", "AUTHORIZED_OK");
        summary.put("timestamp", Instant.now().toString());

        return ResponseEntity.ok(summary);
    }
}
