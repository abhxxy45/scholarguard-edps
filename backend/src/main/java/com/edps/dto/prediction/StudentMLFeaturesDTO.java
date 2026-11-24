package com.edps.dto.prediction;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.io.Serializable;
import java.math.BigDecimal;

public class StudentMLFeaturesDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @JsonProperty("student_id")
    private Long studentId;

    @JsonProperty("attendance_percentage")
    private BigDecimal attendancePercentage;

    @JsonProperty("internal_assessment_marks")
    private BigDecimal internalAssessmentMarks;

    @JsonProperty("unit_test_performance")
    private BigDecimal unitTestPerformance;

    @JsonProperty("assignment_submission")
    private BigDecimal assignmentSubmission;

    @JsonProperty("practical_marks")
    private BigDecimal practicalMarks;

    @JsonProperty("backlog_history")
    private Integer backlogHistory;

    @JsonProperty("fee_pending_status")
    private Integer feePendingStatus; // 0: Paid/Waived, 1: Pending/Partial

    @JsonProperty("family_income")
    private BigDecimal familyIncome;

    @JsonProperty("tenth_percentage")
    private BigDecimal tenthPercentage;

    @JsonProperty("twelfth_percentage")
    private BigDecimal twelfthPercentage;

    @JsonProperty("parents_education")
    private Integer parentsEducation; // Ordinal encoded

    @JsonProperty("distance_from_college")
    private BigDecimal distanceFromCollege;

    public StudentMLFeaturesDTO() {
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public BigDecimal getAttendancePercentage() {
        return attendancePercentage;
    }

    public void setAttendancePercentage(BigDecimal attendancePercentage) {
        this.attendancePercentage = attendancePercentage;
    }

    public BigDecimal getInternalAssessmentMarks() {
        return internalAssessmentMarks;
    }

    public void setInternalAssessmentMarks(BigDecimal internalAssessmentMarks) {
        this.internalAssessmentMarks = internalAssessmentMarks;
    }

    public BigDecimal getUnitTestPerformance() {
        return unitTestPerformance;
    }

    public void setUnitTestPerformance(BigDecimal unitTestPerformance) {
        this.unitTestPerformance = unitTestPerformance;
    }

    public BigDecimal getAssignmentSubmission() {
        return assignmentSubmission;
    }

    public void setAssignmentSubmission(BigDecimal assignmentSubmission) {
        this.assignmentSubmission = assignmentSubmission;
    }

    public BigDecimal getPracticalMarks() {
        return practicalMarks;
    }

    public void setPracticalMarks(BigDecimal practicalMarks) {
        this.practicalMarks = practicalMarks;
    }

    public Integer getBacklogHistory() {
        return backlogHistory;
    }

    public void setBacklogHistory(Integer backlogHistory) {
        this.backlogHistory = backlogHistory;
    }

    public Integer getFeePendingStatus() {
        return feePendingStatus;
    }

    public void setFeePendingStatus(Integer feePendingStatus) {
        this.feePendingStatus = feePendingStatus;
    }

    public BigDecimal getFamilyIncome() {
        return familyIncome;
    }

    public void setFamilyIncome(BigDecimal familyIncome) {
        this.familyIncome = familyIncome;
    }

    public BigDecimal getTenthPercentage() {
        return tenthPercentage;
    }

    public void setTenthPercentage(BigDecimal tenthPercentage) {
        this.tenthPercentage = tenthPercentage;
    }

    public BigDecimal getTwelfthPercentage() {
        return twelfthPercentage;
    }

    public void setTwelfthPercentage(BigDecimal twelfthPercentage) {
        this.twelfthPercentage = twelfthPercentage;
    }

    public Integer getParentsEducation() {
        return parentsEducation;
    }

    public void setParentsEducation(Integer parentsEducation) {
        this.parentsEducation = parentsEducation;
    }

    public BigDecimal getDistanceFromCollege() {
        return distanceFromCollege;
    }

    public void setDistanceFromCollege(BigDecimal distanceFromCollege) {
        this.distanceFromCollege = distanceFromCollege;
    }
}
