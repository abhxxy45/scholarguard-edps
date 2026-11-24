package com.edps.dto.admin;

import javax.validation.constraints.NotNull;
import java.io.Serializable;

public class FacultyAssignmentDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private String facultyIdNumber;

    @NotNull(message = "Department ID is required")
    private Long departmentId;

    @NotNull(message = "Course ID is required")
    private Long courseId;

    private Long semesterId;

    @NotNull(message = "Division ID is required")
    private Long divisionId;

    private String designation;

    public FacultyAssignmentDTO() {
    }

    public String getFacultyIdNumber() {
        return facultyIdNumber;
    }

    public void setFacultyIdNumber(String facultyIdNumber) {
        this.facultyIdNumber = facultyIdNumber;
    }

    public Long getDepartmentId() {
        return departmentId;
    }

    public void setDepartmentId(Long departmentId) {
        this.departmentId = departmentId;
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public Long getSemesterId() {
        return semesterId;
    }

    public void setSemesterId(Long semesterId) {
        this.semesterId = semesterId;
    }

    public Long getDivisionId() {
        return divisionId;
    }

    public void setDivisionId(Long divisionId) {
        this.divisionId = divisionId;
    }

    public String getDesignation() {
        return designation;
    }

    public void setDesignation(String designation) {
        this.designation = designation;
    }
}
