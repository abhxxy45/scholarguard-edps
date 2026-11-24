package com.edps.dto.academic;

import java.io.Serializable;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class SemesterDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;
    private Long courseId;
    private String courseName;
    private String courseCode;
    private Long departmentId;
    private String departmentName;
    private Integer semesterNumber;
    private String academicYear;
    private String term;
    private Integer courseCount = 0;
    private Integer subjectCount = 0;
    private List<SubjectDTO> subjects;

    public SemesterDTO() {
    }

    public SemesterDTO(Long id, Long courseId, String courseName, Integer semesterNumber, String academicYear, String term) {
        this.id = id;
        this.courseId = courseId;
        this.courseName = courseName;
        this.semesterNumber = semesterNumber;
        this.academicYear = academicYear;
        this.term = term;
    }

    public SemesterDTO(Long id, Long courseId, String courseName, String courseCode, Long departmentId,
                       String departmentName, Integer semesterNumber, String academicYear, String term,
                       Integer courseCount, List<SubjectDTO> subjects) {
        this.id = id;
        this.courseId = courseId;
        this.courseName = courseName;
        this.courseCode = courseCode;
        this.departmentId = departmentId;
        this.departmentName = departmentName;
        this.semesterNumber = semesterNumber;
        this.academicYear = academicYear;
        this.term = term;
        this.courseCount = courseCount != null ? courseCount : (subjects != null ? subjects.size() : 0);
        this.subjectCount = this.courseCount;
        this.subjects = subjects;
    }

    /**
     * Compatibility helper returning a nested course object for frontend consumers
     * reading s.course.name, s.course.id, s.course.courseName, or s.course.code.
     */
    public Map<String, Object> getCourse() {
        if (courseId == null && courseName == null) {
            return null;
        }
        Map<String, Object> map = new HashMap<>();
        map.put("id", courseId);
        map.put("courseId", courseId);
        map.put("name", courseName);
        map.put("courseName", courseName);
        map.put("code", courseCode);
        map.put("courseCode", courseCode);
        map.put("departmentId", departmentId);
        map.put("departmentName", departmentName);
        return map;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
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

    public Integer getSemesterNumber() {
        return semesterNumber;
    }

    public String getName() {
        return semesterNumber != null ? "Semester " + semesterNumber : "Semester";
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

    public Integer getCourseCount() {
        return courseCount;
    }

    public void setCourseCount(Integer courseCount) {
        this.courseCount = courseCount;
    }

    public Integer getSubjectCount() {
        return subjectCount;
    }

    public void setSubjectCount(Integer subjectCount) {
        this.subjectCount = subjectCount;
    }

    public List<SubjectDTO> getSubjects() {
        return subjects;
    }

    public void setSubjects(List<SubjectDTO> subjects) {
        this.subjects = subjects;
        if (subjects != null) {
            this.courseCount = subjects.size();
            this.subjectCount = subjects.size();
        }
    }
}
