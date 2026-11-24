package com.edps.dto.academic;

import com.edps.entity.enums.FeeStatus;
import com.edps.entity.enums.ResultStatus;

import java.io.Serializable;
import java.math.BigDecimal;

public class AcademicProgressDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long studentId;
    private String enrollmentNumber;
    private String rollNumber;
    private String studentName;
    private String departmentName;
    private String courseName;
    private Integer semesterNumber;
    private String divisionName;

    // Academic KPIs
    private BigDecimal overallAttendancePercentage;
    private String attendanceStatus; // GOOD, WARNING, CRITICAL

    private BigDecimal averageInternalMarks;
    private BigDecimal averageUnitTestMarks;
    private BigDecimal assignmentCompletionRate;
    private BigDecimal averagePracticalMarks;

    private Integer activeBacklogsCount;
    private Integer clearedBacklogsCount;

    private BigDecimal latestSgpa;
    private BigDecimal currentCgpa;
    private Integer totalCreditsEarned;

    private ResultStatus latestResultStatus;

    private FeeStatus feeStatus;
    private BigDecimal feePendingAmount;

    private Integer totalAssessmentsRecorded;
    private Integer totalAssignmentsRecorded;

    public AcademicProgressDTO() {
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public String getEnrollmentNumber() {
        return enrollmentNumber;
    }

    public void setEnrollmentNumber(String enrollmentNumber) {
        this.enrollmentNumber = enrollmentNumber;
    }

    public String getRollNumber() {
        return rollNumber;
    }

    public void setRollNumber(String rollNumber) {
        this.rollNumber = rollNumber;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getDepartmentName() {
        return departmentName;
    }

    public void setDepartmentName(String departmentName) {
        this.departmentName = departmentName;
    }

    public String getCourseName() {
        return courseName;
    }

    public void setCourseName(String courseName) {
        this.courseName = courseName;
    }

    public Integer getSemesterNumber() {
        return semesterNumber;
    }

    public void setSemesterNumber(Integer semesterNumber) {
        this.semesterNumber = semesterNumber;
    }

    public String getDivisionName() {
        return divisionName;
    }

    public void setDivisionName(String divisionName) {
        this.divisionName = divisionName;
    }

    public BigDecimal getOverallAttendancePercentage() {
        return overallAttendancePercentage;
    }

    public void setOverallAttendancePercentage(BigDecimal overallAttendancePercentage) {
        this.overallAttendancePercentage = overallAttendancePercentage;
    }

    public String getAttendanceStatus() {
        return attendanceStatus;
    }

    public void setAttendanceStatus(String attendanceStatus) {
        this.attendanceStatus = attendanceStatus;
    }

    public BigDecimal getAverageInternalMarks() {
        return averageInternalMarks;
    }

    public void setAverageInternalMarks(BigDecimal averageInternalMarks) {
        this.averageInternalMarks = averageInternalMarks;
    }

    public BigDecimal getAverageUnitTestMarks() {
        return averageUnitTestMarks;
    }

    public void setAverageUnitTestMarks(BigDecimal averageUnitTestMarks) {
        this.averageUnitTestMarks = averageUnitTestMarks;
    }

    public BigDecimal getAssignmentCompletionRate() {
        return assignmentCompletionRate;
    }

    public void setAssignmentCompletionRate(BigDecimal assignmentCompletionRate) {
        this.assignmentCompletionRate = assignmentCompletionRate;
    }

    public BigDecimal getAveragePracticalMarks() {
        return averagePracticalMarks;
    }

    public void setAveragePracticalMarks(BigDecimal averagePracticalMarks) {
        this.averagePracticalMarks = averagePracticalMarks;
    }

    public Integer getActiveBacklogsCount() {
        return activeBacklogsCount;
    }

    public void setActiveBacklogsCount(Integer activeBacklogsCount) {
        this.activeBacklogsCount = activeBacklogsCount;
    }

    public Integer getClearedBacklogsCount() {
        return clearedBacklogsCount;
    }

    public void setClearedBacklogsCount(Integer clearedBacklogsCount) {
        this.clearedBacklogsCount = clearedBacklogsCount;
    }

    public BigDecimal getLatestSgpa() {
        return latestSgpa;
    }

    public void setLatestSgpa(BigDecimal latestSgpa) {
        this.latestSgpa = latestSgpa;
    }

    public BigDecimal getCurrentCgpa() {
        return currentCgpa;
    }

    public void setCurrentCgpa(BigDecimal currentCgpa) {
        this.currentCgpa = currentCgpa;
    }

    public Integer getTotalCreditsEarned() {
        return totalCreditsEarned;
    }

    public void setTotalCreditsEarned(Integer totalCreditsEarned) {
        this.totalCreditsEarned = totalCreditsEarned;
    }

    public ResultStatus getLatestResultStatus() {
        return latestResultStatus;
    }

    public void setLatestResultStatus(ResultStatus latestResultStatus) {
        this.latestResultStatus = latestResultStatus;
    }

    public FeeStatus getFeeStatus() {
        return feeStatus;
    }

    public void setFeeStatus(FeeStatus feeStatus) {
        this.feeStatus = feeStatus;
    }

    public BigDecimal getFeePendingAmount() {
        return feePendingAmount;
    }

    public void setFeePendingAmount(BigDecimal feePendingAmount) {
        this.feePendingAmount = feePendingAmount;
    }

    public Integer getTotalAssessmentsRecorded() {
        return totalAssessmentsRecorded;
    }

    public void setTotalAssessmentsRecorded(Integer totalAssessmentsRecorded) {
        this.totalAssessmentsRecorded = totalAssessmentsRecorded;
    }

    public Integer getTotalAssignmentsRecorded() {
        return totalAssignmentsRecorded;
    }

    public void setTotalAssignmentsRecorded(Integer totalAssignmentsRecorded) {
        this.totalAssignmentsRecorded = totalAssignmentsRecorded;
    }
}
