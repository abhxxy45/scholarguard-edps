package com.edps.controller;

import com.edps.dto.academic.*;
import com.edps.dto.admin.*;
import com.edps.dto.auth.ApiResponse;
import com.edps.entity.AuditLog;
import com.edps.entity.User;
import com.edps.entity.enums.AccountStatus;
import com.edps.exception.ResourceNotFoundException;
import com.edps.repository.UserRepository;
import com.edps.service.AdminManagementService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminManagementController {

    @Autowired
    private AdminManagementService adminManagementService;

    @Autowired
    private UserRepository userRepository;

    // ==========================================
    // 1. USER MANAGEMENT
    // ==========================================

    @GetMapping("/users")
    public ResponseEntity<List<UserManagementDTO>> getAllUsers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) AccountStatus status) {
        return ResponseEntity.ok(adminManagementService.getAllUsers(search, role, status));
    }

    @RequestMapping(value = "/users/{id}/status", method = {RequestMethod.PATCH, RequestMethod.PUT})
    public ResponseEntity<UserManagementDTO> updateUserStatus(
            @PathVariable Long id,
            @RequestBody UserStatusUpdateDTO dto,
            Authentication authentication) {
        User admin = resolveAdmin(authentication);
        return ResponseEntity.ok(adminManagementService.updateUserStatus(id, dto.getStatus(), admin));
    }

    // ==========================================
    // 2. FACULTY MANAGEMENT
    // ==========================================

    @GetMapping("/faculty")
    public ResponseEntity<List<UserManagementDTO>> getAllFaculty() {
        return ResponseEntity.ok(adminManagementService.getAllFaculty());
    }

    @PostMapping("/faculty")
    public ResponseEntity<UserManagementDTO> createFaculty(
            @Valid @RequestBody CreateFacultyDTO dto,
            Authentication authentication) {
        User admin = resolveAdmin(authentication);
        UserManagementDTO created = adminManagementService.createFaculty(dto, admin);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/faculty/{id}")
    public ResponseEntity<UserManagementDTO> updateFaculty(
            @PathVariable Long id,
            @Valid @RequestBody CreateFacultyDTO dto,
            Authentication authentication) {
        User admin = resolveAdmin(authentication);
        return ResponseEntity.ok(adminManagementService.updateFaculty(id, dto, admin));
    }

    @PutMapping("/faculty/{id}/assignment")
    public ResponseEntity<UserManagementDTO> assignFacultyClass(
            @PathVariable Long id,
            @Valid @RequestBody FacultyAssignmentDTO dto,
            Authentication authentication) {
        User admin = resolveAdmin(authentication);
        return ResponseEntity.ok(adminManagementService.assignFacultyClass(id, dto, admin));
    }

    @GetMapping("/faculty-assignments-summary")
    public ResponseEntity<java.util.Map<String, Object>> getFacultyAssignmentsSummary() {
        return ResponseEntity.ok(adminManagementService.getFacultyAssignmentsSummary());
    }

    // ==========================================
    // 2.1 FACULTY SUBJECT TEACHING ASSIGNMENTS
    // ==========================================

    @GetMapping("/faculty-subject-assignments")
    public ResponseEntity<List<FacultySubjectAssignmentDTO>> getAllFacultySubjectAssignments(
            @RequestParam(required = false) Long facultyId,
            @RequestParam(required = false) Long divisionId,
            @RequestParam(required = false) Long subjectId) {
        return ResponseEntity.ok(adminManagementService.getAllFacultySubjectAssignments(facultyId, divisionId, subjectId));
    }

    @PostMapping("/faculty-subject-assignments")
    public ResponseEntity<FacultySubjectAssignmentDTO> createFacultySubjectAssignment(
            @Valid @RequestBody FacultySubjectAssignmentDTO dto,
            Authentication authentication) {
        User admin = resolveAdmin(authentication);
        FacultySubjectAssignmentDTO created = adminManagementService.createFacultySubjectAssignment(dto, admin);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/faculty-subject-assignments/{id}")
    public ResponseEntity<FacultySubjectAssignmentDTO> updateFacultySubjectAssignment(
            @PathVariable Long id,
            @Valid @RequestBody FacultySubjectAssignmentDTO dto,
            Authentication authentication) {
        User admin = resolveAdmin(authentication);
        return ResponseEntity.ok(adminManagementService.updateFacultySubjectAssignment(id, dto, admin));
    }

    @DeleteMapping("/faculty-subject-assignments/{id}")
    public ResponseEntity<ApiResponse> deleteFacultySubjectAssignment(
            @PathVariable Long id,
            Authentication authentication) {
        User admin = resolveAdmin(authentication);
        adminManagementService.deleteFacultySubjectAssignment(id, admin);
        return ResponseEntity.ok(new ApiResponse(true, "Faculty subject assignment removed successfully"));
    }

    // ==========================================
    // 3. STUDENT STATUS
    // ==========================================

    @PatchMapping("/students/{id}/status")
    public ResponseEntity<ApiResponse> updateStudentStatus(
            @PathVariable Long id,
            @RequestParam boolean active,
            Authentication authentication) {
        User admin = resolveAdmin(authentication);
        adminManagementService.updateStudentStatus(id, active, admin);
        return ResponseEntity.ok(new ApiResponse(true, "Student status updated to " + (active ? "ACTIVE" : "INACTIVE")));
    }

    // ==========================================
    // 4. ACADEMIC STRUCTURE CRUD
    // ==========================================

    @GetMapping("/departments")
    public ResponseEntity<List<DepartmentDTO>> getAllDepartments() {
        return ResponseEntity.ok(adminManagementService.getAllDepartments());
    }

    @PostMapping("/departments")
    public ResponseEntity<DepartmentDTO> createDepartment(
            @Valid @RequestBody DepartmentCreateUpdateDTO dto,
            Authentication authentication) {
        User admin = resolveAdmin(authentication);
        return new ResponseEntity<>(adminManagementService.createDepartment(dto, admin), HttpStatus.CREATED);
    }

    @PutMapping("/departments/{id}")
    public ResponseEntity<DepartmentDTO> updateDepartment(
            @PathVariable Long id,
            @Valid @RequestBody DepartmentCreateUpdateDTO dto,
            Authentication authentication) {
        User admin = resolveAdmin(authentication);
        return ResponseEntity.ok(adminManagementService.updateDepartment(id, dto, admin));
    }

    @DeleteMapping("/departments/{id}")
    public ResponseEntity<ApiResponse> deleteDepartment(
            @PathVariable Long id,
            Authentication authentication) {
        User admin = resolveAdmin(authentication);
        adminManagementService.deleteDepartment(id, admin);
        return ResponseEntity.ok(new ApiResponse(true, "Department deleted successfully"));
    }

    @GetMapping("/courses")
    public ResponseEntity<List<CourseDTO>> getAllCourses(
            @RequestParam(required = false) Long departmentId) {
        return ResponseEntity.ok(adminManagementService.getAllCourses(departmentId));
    }

    @PostMapping("/courses")
    public ResponseEntity<CourseDTO> createCourse(
            @Valid @RequestBody CourseCreateUpdateDTO dto,
            Authentication authentication) {
        User admin = resolveAdmin(authentication);
        return new ResponseEntity<>(adminManagementService.createCourse(dto, admin), HttpStatus.CREATED);
    }

    @PutMapping("/courses/{id}")
    public ResponseEntity<CourseDTO> updateCourse(
            @PathVariable Long id,
            @Valid @RequestBody CourseCreateUpdateDTO dto,
            Authentication authentication) {
        User admin = resolveAdmin(authentication);
        return ResponseEntity.ok(adminManagementService.updateCourse(id, dto, admin));
    }

    @DeleteMapping("/courses/{id}")
    public ResponseEntity<ApiResponse> deleteCourse(
            @PathVariable Long id,
            Authentication authentication) {
        User admin = resolveAdmin(authentication);
        adminManagementService.deleteCourse(id, admin);
        return ResponseEntity.ok(new ApiResponse(true, "Course deleted successfully"));
    }

    @GetMapping("/semesters")
    public ResponseEntity<List<SemesterDTO>> getAllSemesters(
            @RequestParam(required = false) Long courseId) {
        return ResponseEntity.ok(adminManagementService.getAllSemesters(courseId));
    }

    @PostMapping("/semesters")
    public ResponseEntity<SemesterDTO> createSemester(
            @Valid @RequestBody SemesterCreateUpdateDTO dto,
            Authentication authentication) {
        User admin = resolveAdmin(authentication);
        return new ResponseEntity<>(adminManagementService.createSemester(dto, admin), HttpStatus.CREATED);
    }

    @PutMapping("/semesters/{id}")
    public ResponseEntity<SemesterDTO> updateSemester(
            @PathVariable Long id,
            @Valid @RequestBody SemesterCreateUpdateDTO dto,
            Authentication authentication) {
        User admin = resolveAdmin(authentication);
        return ResponseEntity.ok(adminManagementService.updateSemester(id, dto, admin));
    }

    @DeleteMapping("/semesters/{id}")
    public ResponseEntity<ApiResponse> deleteSemester(
            @PathVariable Long id,
            Authentication authentication) {
        User admin = resolveAdmin(authentication);
        adminManagementService.deleteSemester(id, admin);
        return ResponseEntity.ok(new ApiResponse(true, "Semester deleted successfully"));
    }

    @GetMapping("/divisions")
    public ResponseEntity<List<DivisionDTO>> getAllDivisions(
            @RequestParam(required = false) Long semesterId) {
        return ResponseEntity.ok(adminManagementService.getAllDivisions(semesterId));
    }

    @PostMapping("/divisions")
    public ResponseEntity<DivisionDTO> createDivision(
            @Valid @RequestBody DivisionCreateUpdateDTO dto,
            Authentication authentication) {
        User admin = resolveAdmin(authentication);
        return new ResponseEntity<>(adminManagementService.createDivision(dto, admin), HttpStatus.CREATED);
    }

    @PutMapping("/divisions/{id}")
    public ResponseEntity<DivisionDTO> updateDivision(
            @PathVariable Long id,
            @Valid @RequestBody DivisionCreateUpdateDTO dto,
            Authentication authentication) {
        User admin = resolveAdmin(authentication);
        return ResponseEntity.ok(adminManagementService.updateDivision(id, dto, admin));
    }

    @DeleteMapping("/divisions/{id}")
    public ResponseEntity<ApiResponse> deleteDivision(
            @PathVariable Long id,
            Authentication authentication) {
        User admin = resolveAdmin(authentication);
        adminManagementService.deleteDivision(id, admin);
        return ResponseEntity.ok(new ApiResponse(true, "Division deleted successfully"));
    }

    // ==========================================
    // 5. AUDIT LOGS / SYSTEM MONITORING
    // ==========================================

    @GetMapping("/audit-logs")
    public ResponseEntity<List<AuditLogDTO>> getAuditLogs(
            @RequestParam(required = false) String action,
            @RequestParam(defaultValue = "100") int limit) {
        return ResponseEntity.ok(adminManagementService.getAuditLogs(action, limit));
    }

    // ==========================================
    // 6. SYSTEM SETTINGS
    // ==========================================

    @GetMapping("/settings")
    public ResponseEntity<AdminSettingsDTO> getSettings() {
        return ResponseEntity.ok(adminManagementService.getSettings());
    }

    @PutMapping("/settings")
    public ResponseEntity<AdminSettingsDTO> updateSettings(
            @RequestBody AdminSettingsDTO dto,
            Authentication authentication) {
        User admin = resolveAdmin(authentication);
        return ResponseEntity.ok(adminManagementService.updateSettings(dto, admin));
    }

    private User resolveAdmin(Authentication authentication) {
        String username = authentication.getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));
    }
}
