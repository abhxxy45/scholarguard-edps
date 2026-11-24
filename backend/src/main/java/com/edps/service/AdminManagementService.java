package com.edps.service;

import com.edps.dto.academic.*;
import com.edps.dto.admin.*;
import com.edps.entity.User;
import com.edps.entity.enums.AccountStatus;

import java.util.List;

public interface AdminManagementService {

    // User Governance
    List<UserManagementDTO> getAllUsers(String search, String role, AccountStatus status);
    UserManagementDTO updateUserStatus(Long userId, AccountStatus status, User adminUser);

    // Faculty Management
    List<UserManagementDTO> getAllFaculty();
    UserManagementDTO createFaculty(CreateFacultyDTO dto, User adminUser);
    UserManagementDTO updateFaculty(Long facultyId, CreateFacultyDTO dto, User adminUser);
    UserManagementDTO assignFacultyClass(Long facultyId, FacultyAssignmentDTO dto, User adminUser);

    // Student Status
    void updateStudentStatus(Long studentId, boolean active, User adminUser);

    // Academic Structure CRUD
    List<DepartmentDTO> getAllDepartments();
    DepartmentDTO createDepartment(DepartmentCreateUpdateDTO dto, User adminUser);
    DepartmentDTO updateDepartment(Long id, DepartmentCreateUpdateDTO dto, User adminUser);
    void deleteDepartment(Long id, User adminUser);

    List<CourseDTO> getAllCourses(Long departmentId);
    CourseDTO createCourse(CourseCreateUpdateDTO dto, User adminUser);
    CourseDTO updateCourse(Long id, CourseCreateUpdateDTO dto, User adminUser);
    void deleteCourse(Long id, User adminUser);

    List<SemesterDTO> getAllSemesters(Long courseId);
    SemesterDTO createSemester(SemesterCreateUpdateDTO dto, User adminUser);
    SemesterDTO updateSemester(Long id, SemesterCreateUpdateDTO dto, User adminUser);
    void deleteSemester(Long id, User adminUser);

    List<DivisionDTO> getAllDivisions(Long semesterId);
    DivisionDTO createDivision(DivisionCreateUpdateDTO dto, User adminUser);
    DivisionDTO updateDivision(Long id, DivisionCreateUpdateDTO dto, User adminUser);
    void deleteDivision(Long id, User adminUser);

    // System Monitoring / Audit Logs
    List<AuditLogDTO> getAuditLogs(String action, int limit);

    // System Settings
    AdminSettingsDTO getSettings();
    AdminSettingsDTO updateSettings(AdminSettingsDTO dto, User adminUser);

    // Faculty Assignments Structure Overview
    java.util.Map<String, Object> getFacultyAssignmentsSummary();

    // Faculty Subject Teaching Assignments (Explicit subject-level authorization)
    List<FacultySubjectAssignmentDTO> getAllFacultySubjectAssignments(Long facultyId, Long divisionId, Long subjectId);
    FacultySubjectAssignmentDTO createFacultySubjectAssignment(FacultySubjectAssignmentDTO dto, User adminUser);
    FacultySubjectAssignmentDTO updateFacultySubjectAssignment(Long id, FacultySubjectAssignmentDTO dto, User adminUser);
    void deleteFacultySubjectAssignment(Long id, User adminUser);
}
