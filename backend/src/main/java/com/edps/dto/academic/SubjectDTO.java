package com.edps.dto.academic;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Size;
import java.io.Serializable;

public class SubjectDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;

    @NotNull(message = "Semester ID is required")
    private Long semesterId;

    private Integer semesterNumber;

    private String courseName;
    private String courseCode;
    private String departmentName;

    @NotBlank(message = "Subject code is required")
    @Size(max = 30, message = "Subject code cannot exceed 30 characters")
    private String subjectCode;

    @NotBlank(message = "Subject name is required")
    @Size(max = 150, message = "Subject name cannot exceed 150 characters")
    private String subjectName;

    @NotNull(message = "Credits are required")
    private Integer credits;

    private String category = "Major";

    private String electiveGroup;

    private Boolean isPractical = false;

    public SubjectDTO() {
    }

    public SubjectDTO(Long id, Long semesterId, Integer semesterNumber, String courseName,
                      String subjectCode, String subjectName, Integer credits, Boolean isPractical) {
        this.id = id;
        this.semesterId = semesterId;
        this.semesterNumber = semesterNumber;
        this.courseName = courseName;
        this.subjectCode = subjectCode;
        this.subjectName = subjectName;
        this.credits = credits;
        this.isPractical = isPractical;
        this.category = "Major";
    }

    public SubjectDTO(Long id, Long semesterId, Integer semesterNumber, String courseName,
                      String subjectCode, String subjectName, Integer credits, String category,
                      String electiveGroup, Boolean isPractical) {
        this.id = id;
        this.semesterId = semesterId;
        this.semesterNumber = semesterNumber;
        this.courseName = courseName;
        this.subjectCode = subjectCode;
        this.subjectName = subjectName;
        this.credits = credits;
        this.category = category != null ? category : "Major";
        this.electiveGroup = electiveGroup;
        this.isPractical = isPractical;
    }

    public SubjectDTO(Long id, Long semesterId, Integer semesterNumber, String courseName,
                      String courseCode, String departmentName, String subjectCode, String subjectName,
                      Integer credits, String category, String electiveGroup, Boolean isPractical) {
        this.id = id;
        this.semesterId = semesterId;
        this.semesterNumber = semesterNumber;
        this.courseName = courseName;
        this.courseCode = courseCode;
        this.departmentName = departmentName;
        this.subjectCode = subjectCode;
        this.subjectName = subjectName;
        this.credits = credits;
        this.category = category != null ? category : "Major";
        this.electiveGroup = electiveGroup;
        this.isPractical = isPractical;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getSemesterId() {
        return semesterId;
    }

    public void setSemesterId(Long semesterId) {
        this.semesterId = semesterId;
    }

    public Integer getSemesterNumber() {
        return semesterNumber;
    }

    public void setSemesterNumber(Integer semesterNumber) {
        this.semesterNumber = semesterNumber;
    }

    public String getCourseName() {
        return courseName;
    }

    public void setCourseName(String courseName) {
        this.courseName = courseName;
    }

    public String getCourseCode() {
        return courseCode;
    }

    public void setCourseCode(String courseCode) {
        this.courseCode = courseCode;
    }

    public String getDepartmentName() {
        return departmentName;
    }

    public void setDepartmentName(String departmentName) {
        this.departmentName = departmentName;
    }

    public String getSubjectCode() {
        return subjectCode;
    }

    public void setSubjectCode(String subjectCode) {
        this.subjectCode = subjectCode;
    }

    public String getSubjectName() {
        return subjectName;
    }

    public void setSubjectName(String subjectName) {
        this.subjectName = subjectName;
    }

    public Integer getCredits() {
        return credits;
    }

    public void setCredits(Integer credits) {
        this.credits = credits;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getElectiveGroup() {
        return electiveGroup;
    }

    public void setElectiveGroup(String electiveGroup) {
        this.electiveGroup = electiveGroup;
    }

    public Boolean getIsPractical() {
        return isPractical;
    }

    public void setIsPractical(Boolean isPractical) {
        this.isPractical = isPractical;
    }
}
