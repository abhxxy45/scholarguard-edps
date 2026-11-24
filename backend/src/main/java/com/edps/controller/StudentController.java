package com.edps.controller;

import com.edps.dto.auth.ApiResponse;
import com.edps.dto.student.*;
import com.edps.entity.enums.FeeStatus;
import com.edps.security.CustomUserDetails;
import com.edps.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    @Autowired
    private StudentService studentService;

    /**
     * Register a new student profile.
     * Restricted to ADMIN users.
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<StudentResponseDTO>> registerStudent(
            @Valid @RequestBody StudentRequestDTO request,
            @AuthenticationPrincipal CustomUserDetails currentUser) {

        Long authUserId = currentUser != null ? currentUser.getId() : null;
        StudentResponseDTO created = studentService.registerStudent(request, authUserId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Student registered successfully", created));
    }

    /**
     * Get authenticated student's own profile.
     * Restricted to STUDENT users.
     */
    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<StudentResponseDTO>> getMyProfile(
            @AuthenticationPrincipal CustomUserDetails currentUser) {

        StudentResponseDTO profile = studentService.getCurrentStudentProfile(currentUser.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Student profile retrieved successfully", profile));
    }

    /**
     * Update authenticated student's own profile.
     * Restricted to STUDENT users. Updates permitted personal/family/socioeconomic data.
     */
    @PutMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<StudentResponseDTO>> updateMyProfile(
            @Valid @RequestBody StudentSelfUpdateDTO updateDto,
            @AuthenticationPrincipal CustomUserDetails currentUser) {

        StudentResponseDTO updated = studentService.updateStudentSelf(updateDto, currentUser.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", updated));
    }

    /**
     * Explicit student portal account deactivation.
     * Restricts portal access while preserving all institutional academic, attendance, marks, and prediction records.
     */
    @DeleteMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<String>> deleteMyAccount(
            @AuthenticationPrincipal CustomUserDetails currentUser) {

        studentService.deactivateStudentSelf(currentUser.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Your student portal account has been deactivated successfully. Institutional academic records remain securely preserved."));
    }

    /**
     * Get student by ID.
     * Authorized for ADMIN, FACULTY (assigned division only), or STUDENT (only if requesting own ID).
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'STUDENT')")
    public ResponseEntity<ApiResponse<StudentResponseDTO>> getStudentById(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails currentUser) {

        StudentResponseDTO student = studentService.getStudentById(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Student details retrieved", student));
    }

    /**
     * Full student update by ID.
     * Restricted to ADMIN users.
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<StudentResponseDTO>> updateStudent(
            @PathVariable Long id,
            @Valid @RequestBody StudentUpdateDTO updateDto,
            @AuthenticationPrincipal CustomUserDetails currentUser) {

        StudentResponseDTO updated = studentService.updateStudent(id, updateDto, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Student profile updated successfully", updated));
    }

    /**
     * Faculty-managed update of student's academic and fee attributes.
     * Authorized for ADMIN and FACULTY (assigned division only).
     */
    @PatchMapping("/{id}/faculty")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<ApiResponse<StudentResponseDTO>> updateStudentByFaculty(
            @PathVariable Long id,
            @Valid @RequestBody FacultyStudentUpdateDTO updateDto,
            @AuthenticationPrincipal CustomUserDetails currentUser) {

        StudentResponseDTO updated = studentService.updateStudentByFaculty(id, updateDto, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Student academic/fee status updated successfully", updated));
    }

    /**
     * Search and paginate student directory with multi-criteria filters.
     * Authorized for ADMIN (all students) and FACULTY (strictly locked to assigned division).
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<ApiResponse<PagedResponse<StudentSummaryDTO>>> searchStudents(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Long courseId,
            @RequestParam(required = false) Long semesterId,
            @RequestParam(required = false) Long divisionId,
            @RequestParam(required = false) FeeStatus feeStatus,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir,
            @AuthenticationPrincipal CustomUserDetails currentUser) {

        Sort sort = sortDir.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), 100), sort);
        StudentSearchCriteria criteria = new StudentSearchCriteria(search, departmentId, courseId, semesterId, divisionId, feeStatus);

        PagedResponse<StudentSummaryDTO> result = studentService.searchStudents(criteria, pageable, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Students retrieved successfully", result));
    }
}
