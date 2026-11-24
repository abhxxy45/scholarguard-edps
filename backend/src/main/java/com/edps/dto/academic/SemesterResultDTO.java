package com.edps.dto.academic;

import com.edps.entity.enums.ResultStatus;

import javax.validation.constraints.*;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class SemesterResultDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;

    @NotNull(message = "Student ID is required")
    private Long studentId;

    private String studentEnrollmentNumber;

    private String studentName;

    @NotNull(message = "Semester ID is required")
    private Long semesterId;

    private Integer semesterNumber;

    @NotNull(message = "SGPA is required")
    @DecimalMin(value = "0.00", message = "SGPA cannot be negative")
    @DecimalMax(value = "10.00", message = "SGPA cannot exceed 10.00")
    private BigDecimal sgpa;

    @NotNull(message = "CGPA is required")
    @DecimalMin(value = "0.00", message = "CGPA cannot be negative")
    @DecimalMax(value = "10.00", message = "CGPA cannot exceed 10.00")
    private BigDecimal cgpa;

    @NotNull(message = "Total credits earned is required")
    @Min(value = 0, message = "Credits cannot be negative")
    private Integer totalCreditsEarned;

    @Min(value = 0, message = "Backlogs count cannot be negative")
    private Integer backlogsCount = 0;

    private String backlogSubjects;

    private ResultStatus resultStatus = ResultStatus.PASS;

    private LocalDate declaredDate;

    private LocalDateTime createdAt;

    public SemesterResultDTO() {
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

    public BigDecimal getSgpa() {
        return sgpa;
    }

    public void setSgpa(BigDecimal sgpa) {
        this.sgpa = sgpa;
    }

    public BigDecimal getCgpa() {
        return cgpa;
    }

    public void setCgpa(BigDecimal cgpa) {
        this.cgpa = cgpa;
    }

    public Integer getTotalCreditsEarned() {
        return totalCreditsEarned;
    }

    public void setTotalCreditsEarned(Integer totalCreditsEarned) {
        this.totalCreditsEarned = totalCreditsEarned;
    }

    public Integer getBacklogsCount() {
        return backlogsCount;
    }

    public void setBacklogsCount(Integer backlogsCount) {
        this.backlogsCount = backlogsCount;
    }

    public String getBacklogSubjects() {
        return backlogSubjects;
    }

    public void setBacklogSubjects(String backlogSubjects) {
        this.backlogSubjects = backlogSubjects;
    }

    public ResultStatus getResultStatus() {
        return resultStatus;
    }

    public void setResultStatus(ResultStatus resultStatus) {
        this.resultStatus = resultStatus;
    }

    public LocalDate getDeclaredDate() {
        return declaredDate;
    }

    public void setDeclaredDate(LocalDate declaredDate) {
        this.declaredDate = declaredDate;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
