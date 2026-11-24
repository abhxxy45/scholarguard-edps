package com.edps.controller;

import com.edps.dto.auth.*;
import com.edps.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import javax.validation.Valid;

/**
 * Authentication REST Controller providing secure role-specific login, logout, password resets, and profile inspection.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest loginRequest, HttpServletRequest request) {
        String clientIp = getClientIp(request);
        LoginResponse response = authService.authenticateUser(loginRequest, clientIp);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/student/login")
    public ResponseEntity<LoginResponse> studentLogin(@Valid @RequestBody StudentLoginRequest studentLoginRequest, HttpServletRequest request) {
        String clientIp = getClientIp(request);
        LoginResponse response = authService.authenticateStudent(studentLoginRequest, clientIp);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/faculty/login")
    public ResponseEntity<LoginResponse> facultyLogin(@Valid @RequestBody FacultyLoginRequest facultyLoginRequest, HttpServletRequest request) {
        String clientIp = getClientIp(request);
        LoginResponse response = authService.authenticateFaculty(facultyLoginRequest, clientIp);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/admin/login")
    public ResponseEntity<LoginResponse> adminLogin(@Valid @RequestBody LoginRequest adminLoginRequest, HttpServletRequest request) {
        String clientIp = getClientIp(request);
        LoginResponse response = authService.authenticateAdmin(adminLoginRequest, clientIp);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/logout")
    public ResponseEntity<LogoutResponse> logout(Authentication authentication, HttpServletRequest request) {
        String username = authentication != null ? authentication.getName() : null;
        String clientIp = getClientIp(request);
        LogoutResponse response = authService.logoutUser(username, clientIp);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<ForgotPasswordResponse> forgotPassword(@Valid @RequestBody ForgotPasswordRequest forgotPasswordRequest,
                                                                 HttpServletRequest request) {
        String clientIp = getClientIp(request);
        ForgotPasswordResponse response = authService.processForgotPassword(forgotPasswordRequest, clientIp);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<String>> resetPassword(@Valid @RequestBody ResetPasswordRequest resetPasswordRequest,
                                                             HttpServletRequest request) {
        String clientIp = getClientIp(request);
        ApiResponse<String> response = authService.processResetPassword(resetPasswordRequest, clientIp);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> getCurrentUser(Authentication authentication) {
        if (authentication == null) {
            return ResponseEntity.status(401).build();
        }
        UserProfileResponse response = authService.getCurrentUserProfile(authentication.getName());
        return ResponseEntity.ok(response);
    }

    private String getClientIp(HttpServletRequest request) {
        String remoteAddr = request.getHeader("X-Forwarded-For");
        if (remoteAddr == null || remoteAddr.isEmpty() || "unknown".equalsIgnoreCase(remoteAddr)) {
            remoteAddr = request.getRemoteAddr();
        }
        return remoteAddr != null ? remoteAddr : "127.0.0.1";
    }
}
