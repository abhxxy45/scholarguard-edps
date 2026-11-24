package com.edps.controller;

import com.edps.dto.dashboard.AdminDashboardDTO;
import com.edps.dto.dashboard.FacultyDashboardDTO;
import com.edps.dto.dashboard.StudentDashboardDTO;
import com.edps.entity.User;
import com.edps.exception.ResourceNotFoundException;
import com.edps.repository.UserRepository;
import com.edps.service.DashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    @Autowired
    private DashboardService dashboardService;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminDashboardDTO> getAdminDashboard() {
        return ResponseEntity.ok(dashboardService.getAdminDashboard());
    }

    @GetMapping("/faculty")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<FacultyDashboardDTO> getFacultyDashboard(
            @org.springframework.web.bind.annotation.RequestParam(required = false) Long divisionId,
            Authentication authentication) {
        User user = resolveUser(authentication);
        return ResponseEntity.ok(dashboardService.getFacultyDashboard(user.getId(), divisionId));
    }

    @GetMapping({"/student", "/student/me"})
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<StudentDashboardDTO> getStudentDashboard(Authentication authentication) {
        User user = resolveUser(authentication);
        return ResponseEntity.ok(dashboardService.getStudentDashboard(user.getId()));
    }

    private User resolveUser(Authentication authentication) {
        String username = authentication.getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));
    }
}
