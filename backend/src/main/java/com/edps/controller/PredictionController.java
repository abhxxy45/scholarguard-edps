package com.edps.controller;

import com.edps.dto.prediction.PredictionHistoryDTO;
import com.edps.dto.prediction.PredictionResponseDTO;
import com.edps.dto.prediction.StudentMLFeaturesDTO;
import com.edps.entity.Student;
import com.edps.entity.User;
import com.edps.exception.ResourceNotFoundException;
import com.edps.exception.UnauthorizedAccessException;
import com.edps.repository.StudentRepository;
import com.edps.repository.UserRepository;
import com.edps.service.FacultyScopeService;
import com.edps.service.PredictionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/predictions")
public class PredictionController {

    @Autowired
    private PredictionService predictionService;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FacultyScopeService facultyScopeService;

    @PostMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<PredictionResponseDTO> predictStudentRisk(@PathVariable Long studentId, Authentication authentication) {
        verifyStudentAccess(studentId, authentication);
        PredictionResponseDTO response = predictionService.predictDropoutRisk(studentId);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/student/{studentId}/latest")
    @Transactional(readOnly = true)
    public ResponseEntity<PredictionResponseDTO> getLatestPrediction(
            @PathVariable Long studentId,
            Authentication authentication) {
        verifyStudentAccess(studentId, authentication);
        return ResponseEntity.ok(predictionService.getLatestPrediction(studentId));
    }

    @GetMapping("/student/{studentId}")
    @Transactional(readOnly = true)
    public ResponseEntity<List<PredictionHistoryDTO>> getPredictionHistory(
            @PathVariable Long studentId,
            Authentication authentication) {
        verifyStudentAccess(studentId, authentication);
        return ResponseEntity.ok(predictionService.getPredictionHistory(studentId));
    }

    @GetMapping("/student/{studentId}/features")
    @Transactional(readOnly = true)
    public ResponseEntity<StudentMLFeaturesDTO> getExtractedFeatures(
            @PathVariable Long studentId,
            Authentication authentication) {
        verifyStudentAccess(studentId, authentication);
        return ResponseEntity.ok(predictionService.extractStudentFeatures(studentId));
    }

    @GetMapping("/me")
    public ResponseEntity<PredictionResponseDTO> getMyLatestPrediction(Authentication authentication) {
        Student student = resolveCurrentStudent(authentication);
        return ResponseEntity.ok(predictionService.getLatestPrediction(student.getId()));
    }

    @GetMapping("/me/history")
    public ResponseEntity<List<PredictionHistoryDTO>> getMyPredictionHistory(Authentication authentication) {
        Student student = resolveCurrentStudent(authentication);
        return ResponseEntity.ok(predictionService.getPredictionHistory(student.getId()));
    }

    @GetMapping("/history")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<List<PredictionHistoryDTO>> getAllRecentPredictions(Authentication authentication) {
        List<PredictionHistoryDTO> list = predictionService.getAllRecentPredictions();
        boolean isFaculty = authentication != null && authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_FACULTY"));
        if (isFaculty) {
            User facultyUser = userRepository.findByUsername(authentication.getName()).orElse(null);
            if (facultyUser != null) {
                java.util.Set<Long> allowedDivisionIds = facultyScopeService.getAllowedDivisionIds(facultyUser.getId());
                list = list.stream().filter(p -> {
                    if (p.getStudentId() == null) return false;
                    Student s = studentRepository.findById(p.getStudentId()).orElse(null);
                    return s != null && s.getDivision() != null
                            && allowedDivisionIds.contains(s.getDivision().getId());
                }).collect(java.util.stream.Collectors.toList());
            }
        }
        return ResponseEntity.ok(list);
    }

    // ==========================================
    // SECURITY UTILITIES
    // ==========================================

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
            User facultyUser = userRepository.findByUsername(authentication.getName())
                    .orElseThrow(() -> new UnauthorizedAccessException("Faculty user record not found."));
            facultyScopeService.assertCanAccessStudent(facultyUser.getId(), studentId);
            return;
        }

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));

        String username = authentication.getName();
        if (student.getUser() == null || !student.getUser().getUsername().equals(username)) {
            throw new UnauthorizedAccessException("Strictly prohibited from accessing another student's ML predictions");
        }
    }

    private Student resolveCurrentStudent(Authentication authentication) {
        if (authentication == null) {
            throw new UnauthorizedAccessException("Unauthenticated request");
        }
        String username = authentication.getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));

        return studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not linked to user account: " + username));
    }
}
