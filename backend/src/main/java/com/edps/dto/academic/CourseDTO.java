package com.edps.dto.academic;

import java.io.Serializable;

public class CourseDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;
    private Long departmentId;
    private String departmentName;
    private String courseCode;
    private String courseName;
    private Integer totalSemesters;

    public CourseDTO() {
    }

    public CourseDTO(Long id, Long departmentId, String departmentName, String courseCode, String courseName, Integer totalSemesters) {
        this.id = id;
        this.departmentId = departmentId;
        this.departmentName = departmentName;
        this.courseCode = courseCode;
        this.courseName = courseName;
        this.totalSemesters = totalSemesters;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getDepartmentId() {
        return departmentId;
    }

    public void setDepartmentId(Long departmentId) {
        this.departmentId = departmentId;
    }

    public String getDepartmentName() {
        return departmentName;
    }

    public void setDepartmentName(String departmentName) {
        this.departmentName = departmentName;
    }

    public String getCourseCode() {
        return courseCode;
    }

    public void setCourseCode(String courseCode) {
        this.courseCode = courseCode;
    }

    public String getCourseName() {
        return courseName;
    }

    public String getName() {
        return courseName;
    }

    public void setCourseName(String courseName) {
        this.courseName = courseName;
    }

    public Integer getTotalSemesters() {
        return totalSemesters;
    }

    public void setTotalSemesters(Integer totalSemesters) {
        this.totalSemesters = totalSemesters;
    }
}
