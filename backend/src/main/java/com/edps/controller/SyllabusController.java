package com.edps.controller;

import com.edps.dto.auth.ApiResponse;
import com.edps.dto.syllabus.SyllabusCreateUpdateDTO;
import com.edps.dto.syllabus.SyllabusDTO;
import com.edps.dto.syllabus.SyllabusSummaryDTO;
import com.edps.entity.User;
import com.edps.exception.ResourceNotFoundException;
import com.edps.repository.UserRepository;
import com.edps.service.SyllabusService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/syllabus")
@PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'STUDENT')")
public class SyllabusController {

    @Autowired
    private SyllabusService syllabusService;

    @Autowired
    private UserRepository userRepository;

    private User resolveCurrentUser(Authentication authentication) {
        if (authentication == null) {
            return null;
        }
        String username = authentication.getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));
    }

    /**
     * List syllabus summaries filtered by course (program), semester, category, or search term.
     * Enforces strict role-based access control server-side.
     */
    @GetMapping
    public ResponseEntity<List<SyllabusSummaryDTO>> getSyllabusSummaries(
            @RequestParam(required = false) Long courseId,
            @RequestParam(required = false) Long semesterId,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search,
            Authentication authentication) {
        User currentUser = resolveCurrentUser(authentication);
        List<SyllabusSummaryDTO> summaries = syllabusService.getSyllabusSummaries(courseId, semesterId, category, search, currentUser);
        return ResponseEntity.ok(summaries);
    }

    /**
     * Get detailed syllabus by syllabus ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<SyllabusDTO> getSyllabusById(
            @PathVariable Long id,
            Authentication authentication) {
        User currentUser = resolveCurrentUser(authentication);
        SyllabusDTO syllabus = syllabusService.getSyllabusById(id, currentUser);
        return ResponseEntity.ok(syllabus);
    }

    /**
     * Get detailed syllabus by subject (curriculum course) ID.
     * If no detailed syllabus has been created yet, returns an empty structure with status="NOT_ADDED".
     */
    @GetMapping("/subject/{subjectId}")
    public ResponseEntity<SyllabusDTO> getSyllabusBySubjectId(
            @PathVariable Long subjectId,
            Authentication authentication) {
        User currentUser = resolveCurrentUser(authentication);
        SyllabusDTO syllabus = syllabusService.getSyllabusBySubjectId(subjectId, currentUser);
        return ResponseEntity.ok(syllabus);
    }

    /**
     * Create a new syllabus (ADMIN only).
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SyllabusDTO> createSyllabus(
            @Valid @RequestBody SyllabusCreateUpdateDTO dto,
            Authentication authentication) {
        User currentUser = resolveCurrentUser(authentication);
        SyllabusDTO created = syllabusService.createSyllabus(dto, currentUser);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    /**
     * Update an existing syllabus (ADMIN only).
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SyllabusDTO> updateSyllabus(
            @PathVariable Long id,
            @Valid @RequestBody SyllabusCreateUpdateDTO dto,
            Authentication authentication) {
        User currentUser = resolveCurrentUser(authentication);
        SyllabusDTO updated = syllabusService.updateSyllabus(id, dto, currentUser);
        return ResponseEntity.ok(updated);
    }

    /**
     * Delete a syllabus (ADMIN only).
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteSyllabus(
            @PathVariable Long id,
            Authentication authentication) {
        User currentUser = resolveCurrentUser(authentication);
        syllabusService.deleteSyllabus(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Syllabus deleted successfully"));
    }
}
