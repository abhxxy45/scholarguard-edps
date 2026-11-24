package com.edps.dto.admin;

import java.io.Serializable;
import java.time.LocalDateTime;

public class UserManagementDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;
    private String username;
    private String email;
    private String fullName;
    private String role;
    private String status;
    private String phoneNumber;
    private LocalDateTime lastLogin;
    private LocalDateTime createdAt;

    // Faculty Class-Based Assignment Fields
    private String facultyIdNumber;
    private Long assignedDepartmentId;
    private String assignedDepartmentName;
    private Long assignedCourseId;
    private String assignedCourseName;
    private Long assignedSemesterId;
    private Integer assignedSemesterNumber;
    private Long assignedDivisionId;
    private String assignedDivisionName;
    private String designation;
    private java.util.List<java.util.Map<String, Object>> assignments = new java.util.ArrayList<>();

    public UserManagementDTO() {}

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public boolean isActive() {
        return "ACTIVE".equalsIgnoreCase(this.status);
    }

    public void setActive(boolean active) {
        this.status = active ? "ACTIVE" : "INACTIVE";
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public LocalDateTime getLastLogin() {
        return lastLogin;
    }

    public void setLastLogin(LocalDateTime lastLogin) {
        this.lastLogin = lastLogin;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public String getFacultyIdNumber() {
        return facultyIdNumber;
    }

    public void setFacultyIdNumber(String facultyIdNumber) {
        this.facultyIdNumber = facultyIdNumber;
    }

    public Long getAssignedDepartmentId() {
        return assignedDepartmentId;
    }

    public void setAssignedDepartmentId(Long assignedDepartmentId) {
        this.assignedDepartmentId = assignedDepartmentId;
    }

    public String getAssignedDepartmentName() {
        return assignedDepartmentName;
    }

    public void setAssignedDepartmentName(String assignedDepartmentName) {
        this.assignedDepartmentName = assignedDepartmentName;
    }

    public Long getAssignedCourseId() {
        return assignedCourseId;
    }

    public void setAssignedCourseId(Long assignedCourseId) {
        this.assignedCourseId = assignedCourseId;
    }

    public String getAssignedCourseName() {
        return assignedCourseName;
    }

    public void setAssignedCourseName(String assignedCourseName) {
        this.assignedCourseName = assignedCourseName;
    }

    public Long getAssignedSemesterId() {
        return assignedSemesterId;
    }

    public void setAssignedSemesterId(Long assignedSemesterId) {
        this.assignedSemesterId = assignedSemesterId;
    }

    public Integer getAssignedSemesterNumber() {
        return assignedSemesterNumber;
    }

    public void setAssignedSemesterNumber(Integer assignedSemesterNumber) {
        this.assignedSemesterNumber = assignedSemesterNumber;
    }

    public Long getAssignedDivisionId() {
        return assignedDivisionId;
    }

    public void setAssignedDivisionId(Long assignedDivisionId) {
        this.assignedDivisionId = assignedDivisionId;
    }

    public String getAssignedDivisionName() {
        return assignedDivisionName;
    }

    public void setAssignedDivisionName(String assignedDivisionName) {
        this.assignedDivisionName = assignedDivisionName;
    }

    public String getDesignation() {
        return designation;
    }

    public void setDesignation(String designation) {
        this.designation = designation;
    }

    public java.util.List<java.util.Map<String, Object>> getAssignments() {
        return assignments;
    }

    public void setAssignments(java.util.List<java.util.Map<String, Object>> assignments) {
        this.assignments = assignments;
    }
}
