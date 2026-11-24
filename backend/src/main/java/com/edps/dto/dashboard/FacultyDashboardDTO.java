package com.edps.dto.dashboard;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class FacultyDashboardDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private String facultyName;
    private String facultyUsername;
    private String facultyIdNumber;
    private String departmentName;
    private String assignedCourse;
    private String assignedDivision;
    private Long selectedDivisionId;
    private String selectedDivisionName;
    private List<Map<String, Object>> assignedClasses = new ArrayList<>();
    private List<Map<String, Object>> myTeachingSubjects = new ArrayList<>();

    private long totalCohortStudents;
    private RiskDistributionDTO riskDistribution;
    private List<HighRiskStudentDTO> highRiskAlerts = new ArrayList<>();

    // Attendance Breakdown
    private long goodAttendanceCount;
    private long warningAttendanceCount;
    private long criticalAttendanceCount;
    private double cohortAverageAttendance;

    // Academic Performance Overview
    private double cohortAverageCgpa;
    private double cohortAverageInternalMarks;
    private long totalActiveBacklogs;
    private long totalPendingAssignments;

    // Intervention Workload
    private long totalInterventions;
    private long scheduledInterventions;
    private long inProgressInterventions;
    private long followUpRequiredInterventions;
    private long completedInterventions;

    // Recent Student Activities
    private List<Map<String, Object>> recentActivities = new ArrayList<>();

    public FacultyDashboardDTO() {}

    public String getFacultyName() { return facultyName; }
    public void setFacultyName(String facultyName) { this.facultyName = facultyName; }

    public String getFacultyUsername() { return facultyUsername; }
    public void setFacultyUsername(String facultyUsername) { this.facultyUsername = facultyUsername; }

    public String getFacultyIdNumber() { return facultyIdNumber; }
    public void setFacultyIdNumber(String facultyIdNumber) { this.facultyIdNumber = facultyIdNumber; }

    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }

    public String getAssignedCourse() { return assignedCourse; }
    public void setAssignedCourse(String assignedCourse) { this.assignedCourse = assignedCourse; }

    public String getAssignedDivision() { return assignedDivision; }
    public void setAssignedDivision(String assignedDivision) { this.assignedDivision = assignedDivision; }

    public Long getSelectedDivisionId() { return selectedDivisionId; }
    public void setSelectedDivisionId(Long selectedDivisionId) { this.selectedDivisionId = selectedDivisionId; }

    public String getSelectedDivisionName() { return selectedDivisionName; }
    public void setSelectedDivisionName(String selectedDivisionName) { this.selectedDivisionName = selectedDivisionName; }

    public List<Map<String, Object>> getAssignedClasses() { return assignedClasses; }
    public void setAssignedClasses(List<Map<String, Object>> assignedClasses) { this.assignedClasses = assignedClasses; }

    public List<Map<String, Object>> getMyTeachingSubjects() { return myTeachingSubjects; }
    public void setMyTeachingSubjects(List<Map<String, Object>> myTeachingSubjects) { this.myTeachingSubjects = myTeachingSubjects; }

    public long getTotalCohortStudents() { return totalCohortStudents; }
    public void setTotalCohortStudents(long totalCohortStudents) { this.totalCohortStudents = totalCohortStudents; }

    public RiskDistributionDTO getRiskDistribution() { return riskDistribution; }
    public void setRiskDistribution(RiskDistributionDTO riskDistribution) { this.riskDistribution = riskDistribution; }

    public List<HighRiskStudentDTO> getHighRiskAlerts() { return highRiskAlerts; }
    public void setHighRiskAlerts(List<HighRiskStudentDTO> highRiskAlerts) { this.highRiskAlerts = highRiskAlerts; }

    public long getGoodAttendanceCount() { return goodAttendanceCount; }
    public void setGoodAttendanceCount(long goodAttendanceCount) { this.goodAttendanceCount = goodAttendanceCount; }

    public long getWarningAttendanceCount() { return warningAttendanceCount; }
    public void setWarningAttendanceCount(long warningAttendanceCount) { this.warningAttendanceCount = warningAttendanceCount; }

    public long getCriticalAttendanceCount() { return criticalAttendanceCount; }
    public void setCriticalAttendanceCount(long criticalAttendanceCount) { this.criticalAttendanceCount = criticalAttendanceCount; }

    public double getCohortAverageAttendance() { return cohortAverageAttendance; }
    public void setCohortAverageAttendance(double cohortAverageAttendance) { this.cohortAverageAttendance = cohortAverageAttendance; }

    public double getCohortAverageCgpa() { return cohortAverageCgpa; }
    public void setCohortAverageCgpa(double cohortAverageCgpa) { this.cohortAverageCgpa = cohortAverageCgpa; }

    public double getCohortAverageInternalMarks() { return cohortAverageInternalMarks; }
    public void setCohortAverageInternalMarks(double cohortAverageInternalMarks) { this.cohortAverageInternalMarks = cohortAverageInternalMarks; }

    public long getTotalActiveBacklogs() { return totalActiveBacklogs; }
    public void setTotalActiveBacklogs(long totalActiveBacklogs) { this.totalActiveBacklogs = totalActiveBacklogs; }

    public long getTotalPendingAssignments() { return totalPendingAssignments; }
    public void setTotalPendingAssignments(long totalPendingAssignments) { this.totalPendingAssignments = totalPendingAssignments; }

    public long getTotalInterventions() { return totalInterventions; }
    public void setTotalInterventions(long totalInterventions) { this.totalInterventions = totalInterventions; }

    public long getScheduledInterventions() { return scheduledInterventions; }
    public void setScheduledInterventions(long scheduledInterventions) { this.scheduledInterventions = scheduledInterventions; }

    public long getInProgressInterventions() { return inProgressInterventions; }
    public void setInProgressInterventions(long inProgressInterventions) { this.inProgressInterventions = inProgressInterventions; }

    public long getFollowUpRequiredInterventions() { return followUpRequiredInterventions; }
    public void setFollowUpRequiredInterventions(long followUpRequiredInterventions) { this.followUpRequiredInterventions = followUpRequiredInterventions; }

    public long getCompletedInterventions() { return completedInterventions; }
    public void setCompletedInterventions(long completedInterventions) { this.completedInterventions = completedInterventions; }

    public List<Map<String, Object>> getRecentActivities() { return recentActivities; }
    public void setRecentActivities(List<Map<String, Object>> recentActivities) { this.recentActivities = recentActivities; }
}
