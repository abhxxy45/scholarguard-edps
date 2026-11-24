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
@RequestMapping("/api/faculty")
public class FacultyTestController {

    @GetMapping("/dashboard-summary")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public ResponseEntity<Map<String, Object>> getFacultyDashboardSummary(Authentication authentication) {
        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("scope", "FACULTY_MENTOR_PORTAL");
        summary.put("authenticatedUser", authentication.getName());
        summary.put("authorities", authentication.getAuthorities());
        summary.put("message", "Welcome to Faculty & Counselor Portal. Student risk scorecard and intervention monitoring active.");
        summary.put("status", "AUTHORIZED_OK");
        summary.put("timestamp", Instant.now().toString());

        return ResponseEntity.ok(summary);
    }
}
