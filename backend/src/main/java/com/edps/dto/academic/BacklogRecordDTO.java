package com.edps.dto.academic;

import com.edps.entity.enums.BacklogStatus;

import javax.validation.constraints.*;
import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class BacklogRecordDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;

    @NotNull(message = "Student ID is required")
    private Long studentId;

    private String studentEnrollmentNumber;

    private String studentName;

    @NotNull(message = "Subject ID is required")
    private Long subjectId;

    private String subjectCode;

    private String subjectName;

    @NotNull(message = "Semester ID is required")
    private Long semesterId;

    private Integer semesterNumber;

    private BacklogStatus backlogStatus = BacklogStatus.PENDING;

    @NotBlank(message = "Exam session is required (e.g. 'Winter 2025')")
    @Size(max = 50, message = "Exam session cannot exceed 50 characters")
    private String examSession;

    @NotNull(message = "Attempts count is required")
    @Min(value = 1, message = "Attempts count must be at least 1")
    private Integer attemptsCount = 1;

    private LocalDate clearedDate;

    @Size(max = 255, message = "Remarks cannot exceed 255 characters")
    private String remarks;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public BacklogRecordDTO() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public String getStudentEnrollmentNumber() {
        return studentEnrollmentNumber;
    }

    public void setStudentEnrollmentNumber(String studentEnrollmentNumber) {
        this.studentEnrollmentNumber = studentEnrollmentNumber;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public Long getSubjectId() {
        return subjectId;
    }

    public void setSubjectId(Long subjectId) {
        this.subjectId = subjectId;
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

    public BacklogStatus getBacklogStatus() {
        return backlogStatus;
    }

    public void setBacklogStatus(BacklogStatus backlogStatus) {
        this.backlogStatus = backlogStatus;
    }

    public String getExamSession() {
        return examSession;
    }

    public void setExamSession(String examSession) {
        this.examSession = examSession;
    }

    public Integer getAttemptsCount() {
        return attemptsCount;
    }

    public void setAttemptsCount(Integer attemptsCount) {
        this.attemptsCount = attemptsCount;
    }

    public LocalDate getClearedDate() {
        return clearedDate;
    }

    public void setClearedDate(LocalDate clearedDate) {
        this.clearedDate = clearedDate;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
