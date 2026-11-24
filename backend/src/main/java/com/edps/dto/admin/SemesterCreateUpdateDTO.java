package com.edps.dto.admin;

import javax.validation.constraints.NotNull;
import java.io.Serializable;

public class SemesterCreateUpdateDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @NotNull(message = "Course ID is required")
    private Long courseId;

    @NotNull(message = "Semester number is required")
    private Integer semesterNumber;

    private String academicYear = "2026-2027";
    private String term = "EVEN";

    public SemesterCreateUpdateDTO() {}

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public Integer getSemesterNumber() {
        return semesterNumber;
    }

    public void setSemesterNumber(Integer semesterNumber) {
        this.semesterNumber = semesterNumber;
    }

    public String getAcademicYear() {
        return academicYear;
    }

    public void setAcademicYear(String academicYear) {
        this.academicYear = academicYear;
    }

    public String getTerm() {
        return term;
    }

    public void setTerm(String term) {
        this.term = term;
    }
}
