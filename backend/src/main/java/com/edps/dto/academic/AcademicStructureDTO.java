package com.edps.dto.academic;

import java.io.Serializable;
import java.util.List;

public class AcademicStructureDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private List<DepartmentDTO> departments;
    private List<CourseDTO> courses;
    private List<SemesterDTO> semesters;
    private List<DivisionDTO> divisions;

    public AcademicStructureDTO() {
    }

    public AcademicStructureDTO(List<DepartmentDTO> departments, List<CourseDTO> courses,
                                List<SemesterDTO> semesters, List<DivisionDTO> divisions) {
        this.departments = departments;
        this.courses = courses;
        this.semesters = semesters;
        this.divisions = divisions;
    }

    public List<DepartmentDTO> getDepartments() {
        return departments;
    }

    public void setDepartments(List<DepartmentDTO> departments) {
        this.departments = departments;
    }

    public List<CourseDTO> getCourses() {
        return courses;
    }

    public void setCourses(List<CourseDTO> courses) {
        this.courses = courses;
    }

    public List<SemesterDTO> getSemesters() {
        return semesters;
    }

    public void setSemesters(List<SemesterDTO> semesters) {
        this.semesters = semesters;
    }

    public List<DivisionDTO> getDivisions() {
        return divisions;
    }

    public void setDivisions(List<DivisionDTO> divisions) {
        this.divisions = divisions;
    }
}
