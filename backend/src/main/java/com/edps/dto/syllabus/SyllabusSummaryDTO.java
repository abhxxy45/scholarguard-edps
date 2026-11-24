package com.edps.dto.syllabus;

import java.io.Serializable;
import java.time.LocalDateTime;

public class SyllabusSummaryDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long subjectId;
    private String subjectName;
    private String subjectCode;
    private Integer credits;
    private String category;
    private String electiveGroup;
    private Boolean isPractical;

    private Long semesterId;
    private Integer semesterNumber;

    private Long courseId;
    private String courseName;
    private String courseCode;

    private Long syllabusId;
    private String syllabusTitle;
    private boolean hasSyllabus = false;
    private boolean syllabusAvailable = false;
    private String status = "NOT_ADDED"; // "AVAILABLE" or "NOT_ADDED"
    private String version;
    private Integer totalUnits = 0;
    private LocalDateTime updatedAt;

    public SyllabusSummaryDTO() {
    }

    public Long getSubjectId() {
        return subjectId;
    }

    public void setSubjectId(Long subjectId) {
        this.subjectId = subjectId;
    }

    public String getSubjectName() {
        return subjectName;
    }

    public void setSubjectName(String subjectName) {
        this.subjectName = subjectName;
    }

    public String getSubjectCode() {
        return subjectCode;
    }

    public void setSubjectCode(String subjectCode) {
        this.subjectCode = subjectCode;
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

    public Long getSyllabusId() {
        return syllabusId;
    }

    public void setSyllabusId(Long syllabusId) {
        this.syllabusId = syllabusId;
    }

    public String getSyllabusTitle() {
        return syllabusTitle;
    }

    public void setSyllabusTitle(String syllabusTitle) {
        this.syllabusTitle = syllabusTitle;
    }

    public boolean isHasSyllabus() {
        return hasSyllabus;
    }

    public boolean getHasSyllabus() {
        return hasSyllabus;
    }

    public void setHasSyllabus(boolean hasSyllabus) {
        this.hasSyllabus = hasSyllabus;
    }

    public boolean isSyllabusAvailable() {
        return syllabusAvailable;
    }

    public boolean getSyllabusAvailable() {
        return syllabusAvailable;
    }

    public void setSyllabusAvailable(boolean syllabusAvailable) {
        this.syllabusAvailable = syllabusAvailable;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getVersion() {
        return version;
    }

    public void setVersion(String version) {
        this.version = version;
    }

    public Integer getTotalUnits() {
        return totalUnits;
    }

    public void setTotalUnits(Integer totalUnits) {
        this.totalUnits = totalUnits;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
