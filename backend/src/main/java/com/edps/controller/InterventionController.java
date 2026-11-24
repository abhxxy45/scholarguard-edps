package com.edps.controller;

import com.edps.dto.intervention.InterventionProgressUpdateDTO;
import com.edps.dto.intervention.InterventionRequestDTO;
import com.edps.dto.intervention.InterventionResponseDTO;
import com.edps.dto.intervention.InterventionUpdateDTO;
import com.edps.entity.Student;
import com.edps.entity.User;
import com.edps.exception.ResourceNotFoundException;
import com.edps.exception.UnauthorizedAccessException;
import com.edps.repository.StudentRepository;
import com.edps.repository.UserRepository;
import com.edps.service.FacultyScopeService;
import com.edps.service.InterventionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/interventions")
public class InterventionController {

    @Autowired
    private InterventionService interventionService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private FacultyScopeService facultyScopeService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<InterventionResponseDTO> createIntervention(
            @Valid @RequestBody InterventionRequestDTO dto,
            Authentication authentication) {
        User user = resolveUser(authentication);
        if (!isAdmin(authentication)) {
            facultyScopeService.assertCanAccessStudent(user.getId(), dto.getStudentId());
        }
        InterventionResponseDTO created = interventionService.createIntervention(dto, user.getId());
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<InterventionResponseDTO> getInterventionById(
            @PathVariable Long id,
            Authentication authentication) {
        InterventionResponseDTO intervention = interventionService.getInterventionById(id);
        if (!isAdmin(authentication)) {
            User user = resolveUser(authentication);
            if (isFaculty(authentication)) {
                facultyScopeService.assertCanViewIntervention(
                        user.getId(), intervention.getFacultyId(), intervention.getStudentId());
            } else {
                verifyStudentAccess(intervention.getStudentId(), authentication);
            }
        }
        return ResponseEntity.ok(intervention);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<InterventionResponseDTO> updateIntervention(
            @PathVariable Long id,
            @RequestBody InterventionUpdateDTO dto,
            Authentication authentication) {
        User user = resolveUser(authentication);
        if (!isAdmin(authentication)) {
            InterventionResponseDTO existing = interventionService.getInterventionById(id);
            facultyScopeService.assertCanModifyIntervention(
                    user.getId(), existing.getFacultyId(), existing.getStudentId());
        }
        InterventionResponseDTO updated = interventionService.updateIntervention(id, dto, user.getId());
        return ResponseEntity.ok(updated);
    }

    @PatchMapping("/{id}/progress")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<InterventionResponseDTO> updateInterventionProgress(
            @PathVariable Long id,
            @Valid @RequestBody InterventionProgressUpdateDTO dto,
            Authentication authentication) {
        User user = resolveUser(authentication);
        if (!isAdmin(authentication)) {
            InterventionResponseDTO existing = interventionService.getInterventionById(id);
            facultyScopeService.assertCanModifyIntervention(
                    user.getId(), existing.getFacultyId(), existing.getStudentId());
        }
        InterventionResponseDTO updated = interventionService.updateInterventionProgress(id, dto, user.getId());
        return ResponseEntity.ok(updated);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<List<InterventionResponseDTO>> getAllInterventions(Authentication authentication) {
        User user = resolveUser(authentication);
        if (isAdmin(authentication)) {
            return ResponseEntity.ok(interventionService.getAllInterventions());
        }
        return ResponseEntity.ok(interventionService.getFacultyInterventions(user.getId()));
    }

    @GetMapping("/faculty/my")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<List<InterventionResponseDTO>> getMyFacultyInterventions(Authentication authentication) {
        User user = resolveUser(authentication);
        if (isAdmin(authentication)) {
            return ResponseEntity.ok(interventionService.getAllInterventions());
        }
        return ResponseEntity.ok(interventionService.getFacultyInterventions(user.getId()));
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<InterventionResponseDTO>> getInterventionsByStudent(
            @PathVariable Long studentId,
            Authentication authentication) {
        if (!isAdmin(authentication)) {
            if (isFaculty(authentication)) {
                User user = resolveUser(authentication);
                facultyScopeService.assertCanAccessStudent(user.getId(), studentId);
            } else {
                verifyStudentAccess(studentId, authentication);
            }
        }
        return ResponseEntity.ok(interventionService.getInterventionsByStudent(studentId));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<InterventionResponseDTO>> getMyStudentInterventions(Authentication authentication) {
        User user = resolveUser(authentication);
        return ResponseEntity.ok(interventionService.getMyInterventions(user.getId()));
    }

    private User resolveUser(Authentication authentication) {
        String username = authentication.getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));
    }

    private void verifyStudentAccess(Long studentId, Authentication authentication) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));

        String username = authentication.getName();
        if (student.getUser() == null || !student.getUser().getUsername().equals(username)) {
            throw new UnauthorizedAccessException(
                    "Forbidden: Strictly prohibited from inspecting another student's intervention case records");
        }
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication != null && authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }

    private boolean isFaculty(Authentication authentication) {
        return authentication != null && authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_FACULTY".equals(a.getAuthority()));
    }
}
