package com.edps.dto.faculty;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Authorized faculty view of a student's latest risk assessment and intervention
 * history summary. The risk score is the KNN class score stored by the existing
 * model; it is not presented as a calibrated probability.
 */
public class FacultyRiskStudentDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long studentId;
    private String studentName;
    private String enrollmentNumber;
    private String rollNumber;
    private String departmentCode;
    private String departmentName;
    private String courseName;
    private Long divisionId;
    private String divisionName;
    private Integer semesterNumber;
    private BigDecimal attendancePercentage;

    private Long latestPredictionId;
    private String riskCategory;
    private BigDecimal riskScore;
    private LocalDateTime predictionDate;
    private String modelVersion;

    private long totalInterventions;
    private long activeInterventions;
    private long followUpDueCount;
    private String latestInterventionStatus;
    private String latestInterventionType;
    private LocalDate latestFollowUpDate;
    private List<String> interventionStatuses = new ArrayList<>();

    public FacultyRiskStudentDTO() {
    }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getEnrollmentNumber() { return enrollmentNumber; }
    public void setEnrollmentNumber(String enrollmentNumber) { this.enrollmentNumber = enrollmentNumber; }

    public String getRollNumber() { return rollNumber; }
    public void setRollNumber(String rollNumber) { this.rollNumber = rollNumber; }

    public String getDepartmentCode() { return departmentCode; }
    public void setDepartmentCode(String departmentCode) { this.departmentCode = departmentCode; }

    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }

    public String getCourseName() { return courseName; }
    public void setCourseName(String courseName) { this.courseName = courseName; }

    public Long getDivisionId() { return divisionId; }
    public void setDivisionId(Long divisionId) { this.divisionId = divisionId; }

    public String getDivisionName() { return divisionName; }
    public void setDivisionName(String divisionName) { this.divisionName = divisionName; }

    public Integer getSemesterNumber() { return semesterNumber; }
    public void setSemesterNumber(Integer semesterNumber) { this.semesterNumber = semesterNumber; }

    public BigDecimal getAttendancePercentage() { return attendancePercentage; }
    public void setAttendancePercentage(BigDecimal attendancePercentage) { this.attendancePercentage = attendancePercentage; }

    public Long getLatestPredictionId() { return latestPredictionId; }
    public void setLatestPredictionId(Long latestPredictionId) { this.latestPredictionId = latestPredictionId; }

    public String getRiskCategory() { return riskCategory; }
    public void setRiskCategory(String riskCategory) { this.riskCategory = riskCategory; }

    public BigDecimal getRiskScore() { return riskScore; }
    public void setRiskScore(BigDecimal riskScore) { this.riskScore = riskScore; }

    public LocalDateTime getPredictionDate() { return predictionDate; }
    public void setPredictionDate(LocalDateTime predictionDate) { this.predictionDate = predictionDate; }

    public String getModelVersion() { return modelVersion; }
    public void setModelVersion(String modelVersion) { this.modelVersion = modelVersion; }

    public long getTotalInterventions() { return totalInterventions; }
    public void setTotalInterventions(long totalInterventions) { this.totalInterventions = totalInterventions; }

    public long getActiveInterventions() { return activeInterventions; }
    public void setActiveInterventions(long activeInterventions) { this.activeInterventions = activeInterventions; }

    public long getFollowUpDueCount() { return followUpDueCount; }
    public void setFollowUpDueCount(long followUpDueCount) { this.followUpDueCount = followUpDueCount; }

    public String getLatestInterventionStatus() { return latestInterventionStatus; }
    public void setLatestInterventionStatus(String latestInterventionStatus) { this.latestInterventionStatus = latestInterventionStatus; }

    public String getLatestInterventionType() { return latestInterventionType; }
    public void setLatestInterventionType(String latestInterventionType) { this.latestInterventionType = latestInterventionType; }

    public LocalDate getLatestFollowUpDate() { return latestFollowUpDate; }
    public void setLatestFollowUpDate(LocalDate latestFollowUpDate) { this.latestFollowUpDate = latestFollowUpDate; }

    public List<String> getInterventionStatuses() { return interventionStatuses; }
    public void setInterventionStatuses(List<String> interventionStatuses) { this.interventionStatuses = interventionStatuses; }
}
