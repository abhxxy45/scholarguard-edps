package com.edps.dto.academic;

import javax.validation.constraints.*;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class AttendanceRecordDTO implements Serializable {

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

    @NotNull(message = "Total lectures count is required")
    @Min(value = 1, message = "Total lectures must be at least 1")
    private Integer totalLectures;

    @NotNull(message = "Attended lectures count is required")
    @Min(value = 0, message = "Attended lectures cannot be negative")
    private Integer attendedLectures;

    @DecimalMin(value = "0.00", message = "Attendance percentage cannot be negative")
    @DecimalMax(value = "100.00", message = "Attendance percentage cannot exceed 100")
    private BigDecimal attendancePercentage;

    @NotBlank(message = "Record month is required (e.g., 'August 2026')")
    private String recordMonth;

    private LocalDateTime recordedAt;

    public AttendanceRecordDTO() {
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

    public Integer getTotalLectures() {
        return totalLectures;
    }

    public void setTotalLectures(Integer totalLectures) {
        this.totalLectures = totalLectures;
    }

    public Integer getAttendedLectures() {
        return attendedLectures;
    }

    public void setAttendedLectures(Integer attendedLectures) {
        this.attendedLectures = attendedLectures;
    }

    public BigDecimal getAttendancePercentage() {
        return attendancePercentage;
    }

    public void setAttendancePercentage(BigDecimal attendancePercentage) {
        this.attendancePercentage = attendancePercentage;
    }

    public String getRecordMonth() {
        return recordMonth;
    }

    public void setRecordMonth(String recordMonth) {
        this.recordMonth = recordMonth;
    }

    public LocalDateTime getRecordedAt() {
        return recordedAt;
    }

    public void setRecordedAt(LocalDateTime recordedAt) {
        this.recordedAt = recordedAt;
    }
}
