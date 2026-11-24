package com.edps.controller;

import com.edps.dto.recommendation.RecommendationDTO;
import com.edps.dto.recommendation.RecommendationStatusUpdateDTO;
import com.edps.entity.Student;
import com.edps.entity.User;
import com.edps.exception.ResourceNotFoundException;
import com.edps.exception.UnauthorizedAccessException;
import com.edps.repository.StudentRepository;
import com.edps.repository.UserRepository;
import com.edps.service.RecommendationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {

    @Autowired
    private RecommendationService recommendationService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private com.edps.repository.FacultyAssignmentRepository facultyAssignmentRepository;

    @GetMapping("/student/{studentId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<RecommendationDTO>> getRecommendationsByStudent(
            @PathVariable Long studentId,
            Authentication authentication) {
        verifyStudentAccess(studentId, authentication);
        return ResponseEntity.ok(recommendationService.getRecommendationsByStudent(studentId));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<RecommendationDTO>> getMyRecommendations(Authentication authentication) {
        User user = resolveUser(authentication);
        return ResponseEntity.ok(recommendationService.getMyRecommendations(user.getId()));
    }

    @PostMapping("/generate/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'STUDENT')")
    public ResponseEntity<List<RecommendationDTO>> triggerRecommendationGeneration(
            @PathVariable Long studentId,
            Authentication authentication) {
        verifyStudentAccess(studentId, authentication);
        List<RecommendationDTO> list = recommendationService.generateRecommendations(studentId, null);
        return ResponseEntity.ok(list);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<RecommendationDTO> updateRecommendationStatus(
            @PathVariable Long id,
            @Valid @RequestBody RecommendationStatusUpdateDTO dto,
            Authentication authentication) {
        User user = resolveUser(authentication);
        RecommendationDTO updated = recommendationService.updateRecommendationStatus(id, dto.getStatus(), user.getId());
        return ResponseEntity.ok(updated);
    }

    private User resolveUser(Authentication authentication) {
        String username = authentication.getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));
    }

    private void verifyStudentAccess(Long studentId, Authentication authentication) {
        if (authentication == null) {
            throw new UnauthorizedAccessException("Unauthenticated request");
        }
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (isAdmin) {
            return;
        }

        boolean isFaculty = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_FACULTY"));
        if (isFaculty) {
            User facultyUser = userRepository.findByUsername(authentication.getName()).orElse(null);
            if (facultyUser == null) {
                throw new UnauthorizedAccessException("Faculty user record not found.");
            }
            List<com.edps.entity.FacultyAssignment> assignments = facultyAssignmentRepository.findByFacultyId(facultyUser.getId());
            if (assignments.isEmpty()) {
                throw new UnauthorizedAccessException("Faculty access violation: No assigned classes found for your faculty account.");
            }
Student student = studentRepository.findByIdWithUser(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));
        List<Long> allowedDivisionIds = assignments.stream()
                .map(a -> a.getDivision().getId())
                .collect(java.util.stream.Collectors.toList());
        if (student.getDivision() == null || !allowedDivisionIds.contains(student.getDivision().getId())) {
            throw new UnauthorizedAccessException("Faculty access violation: You are strictly restricted to students in your assigned classes.");
        }
        return;
    }

    Student student = studentRepository.findByIdWithUser(studentId)
            .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));

    String username = authentication.getName();
    if (student.getUser() == null || !student.getUser().getUsername().equals(username)) {
        throw new UnauthorizedAccessException("Forbidden: Strictly prohibited from inspecting another student's recommendations");
    }
}
}
