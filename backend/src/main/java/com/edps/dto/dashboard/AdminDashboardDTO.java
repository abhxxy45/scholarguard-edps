package com.edps.dto.dashboard;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class AdminDashboardDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private long totalStudents;
    private long totalFaculty;
    private long totalDepartments;
    private long totalCourses;

    private RiskDistributionDTO riskDistribution;
    private List<DepartmentStatDTO> departmentStats = new ArrayList<>();
    private List<HighRiskStudentDTO> highRiskAlerts = new ArrayList<>();

    // Prediction Summary
    private long totalPredictionsCount;
    private long highRiskPredictionsCount;
    private double averageDropoutProbability;

    // Institutional Academic Overview
    private double institutionalAverageAttendance;
    private double institutionalAverageCgpa;
    private long totalActiveBacklogs;
    private long totalClearedBacklogs;

    // Intervention Overview
    private long totalInterventions;
    private long scheduledInterventions;
    private long inProgressInterventions;
    private long completedInterventions;

    // Recent System Activity
    private List<Map<String, Object>> recentActivities = new ArrayList<>();

    public AdminDashboardDTO() {}

    public long getTotalStudents() { return totalStudents; }
    public void setTotalStudents(long totalStudents) { this.totalStudents = totalStudents; }

    public long getTotalFaculty() { return totalFaculty; }
    public void setTotalFaculty(long totalFaculty) { this.totalFaculty = totalFaculty; }

    public long getTotalDepartments() { return totalDepartments; }
    public void setTotalDepartments(long totalDepartments) { this.totalDepartments = totalDepartments; }

    public long getTotalCourses() { return totalCourses; }
    public void setTotalCourses(long totalCourses) { this.totalCourses = totalCourses; }

    public RiskDistributionDTO getRiskDistribution() { return riskDistribution; }
    public void setRiskDistribution(RiskDistributionDTO riskDistribution) { this.riskDistribution = riskDistribution; }

    public List<DepartmentStatDTO> getDepartmentStats() { return departmentStats; }
    public void setDepartmentStats(List<DepartmentStatDTO> departmentStats) { this.departmentStats = departmentStats; }

    public List<HighRiskStudentDTO> getHighRiskAlerts() { return highRiskAlerts; }
    public void setHighRiskAlerts(List<HighRiskStudentDTO> highRiskAlerts) { this.highRiskAlerts = highRiskAlerts; }

    public long getTotalPredictionsCount() { return totalPredictionsCount; }
    public void setTotalPredictionsCount(long totalPredictionsCount) { this.totalPredictionsCount = totalPredictionsCount; }

    public long getHighRiskPredictionsCount() { return highRiskPredictionsCount; }
    public void setHighRiskPredictionsCount(long highRiskPredictionsCount) { this.highRiskPredictionsCount = highRiskPredictionsCount; }

    public double getAverageDropoutProbability() { return averageDropoutProbability; }
    public void setAverageDropoutProbability(double averageDropoutProbability) { this.averageDropoutProbability = averageDropoutProbability; }

    public double getInstitutionalAverageAttendance() { return institutionalAverageAttendance; }
    public void setInstitutionalAverageAttendance(double institutionalAverageAttendance) { this.institutionalAverageAttendance = institutionalAverageAttendance; }

    public double getInstitutionalAverageCgpa() { return institutionalAverageCgpa; }
    public void setInstitutionalAverageCgpa(double institutionalAverageCgpa) { this.institutionalAverageCgpa = institutionalAverageCgpa; }

    public long getTotalActiveBacklogs() { return totalActiveBacklogs; }
    public void setTotalActiveBacklogs(long totalActiveBacklogs) { this.totalActiveBacklogs = totalActiveBacklogs; }

    public long getTotalClearedBacklogs() { return totalClearedBacklogs; }
    public void setTotalClearedBacklogs(long totalClearedBacklogs) { this.totalClearedBacklogs = totalClearedBacklogs; }

    public long getTotalInterventions() { return totalInterventions; }
    public void setTotalInterventions(long totalInterventions) { this.totalInterventions = totalInterventions; }

    public long getScheduledInterventions() { return scheduledInterventions; }
    public void setScheduledInterventions(long scheduledInterventions) { this.scheduledInterventions = scheduledInterventions; }

    public long getInProgressInterventions() { return inProgressInterventions; }
    public void setInProgressInterventions(long inProgressInterventions) { this.inProgressInterventions = inProgressInterventions; }

    public long getCompletedInterventions() { return completedInterventions; }
    public void setCompletedInterventions(long completedInterventions) { this.completedInterventions = completedInterventions; }

    public List<Map<String, Object>> getRecentActivities() { return recentActivities; }
    public void setRecentActivities(List<Map<String, Object>> recentActivities) { this.recentActivities = recentActivities; }
}
