package com.edps.dto.dashboard;

import com.edps.dto.academic.AcademicProgressDTO;
import com.edps.dto.prediction.PredictionResponseDTO;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.List;

public class StudentDashboardDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long studentId;
    private String studentName;
    private String enrollmentNumber;
    private String rollNumber;
    private String departmentName;
    private String courseName;
    private Integer semesterNumber;
    private String divisionName;

    // Academic Metrics
    private AcademicProgressDTO academicProgress;

    // ML Risk Telemetry
    private PredictionResponseDTO latestPrediction;

    // Longitudinal Progression for Charts
    private List<SemesterTrendDTO> semesterTrends = new ArrayList<>();

    // Counters
    private long activeRecommendationsCount;
    private long scheduledInterventionsCount;
    private long unreadNotificationsCount;

    public StudentDashboardDTO() {}

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getEnrollmentNumber() { return enrollmentNumber; }
    public void setEnrollmentNumber(String enrollmentNumber) { this.enrollmentNumber = enrollmentNumber; }

    public String getRollNumber() { return rollNumber; }
    public void setRollNumber(String rollNumber) { this.rollNumber = rollNumber; }

    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }

    public String getCourseName() { return courseName; }
    public void setCourseName(String courseName) { this.courseName = courseName; }

    public Integer getSemesterNumber() { return semesterNumber; }
    public void setSemesterNumber(Integer semesterNumber) { this.semesterNumber = semesterNumber; }

    public String getDivisionName() { return divisionName; }
    public void setDivisionName(String divisionName) { this.divisionName = divisionName; }

    public AcademicProgressDTO getAcademicProgress() { return academicProgress; }
    public void setAcademicProgress(AcademicProgressDTO academicProgress) { this.academicProgress = academicProgress; }

    public PredictionResponseDTO getLatestPrediction() { return latestPrediction; }
    public void setLatestPrediction(PredictionResponseDTO latestPrediction) { this.latestPrediction = latestPrediction; }

    public List<SemesterTrendDTO> getSemesterTrends() { return semesterTrends; }
    public void setSemesterTrends(List<SemesterTrendDTO> semesterTrends) { this.semesterTrends = semesterTrends; }

    public long getActiveRecommendationsCount() { return activeRecommendationsCount; }
    public void setActiveRecommendationsCount(long activeRecommendationsCount) { this.activeRecommendationsCount = activeRecommendationsCount; }

    public long getScheduledInterventionsCount() { return scheduledInterventionsCount; }
    public void setScheduledInterventionsCount(long scheduledInterventionsCount) { this.scheduledInterventionsCount = scheduledInterventionsCount; }

    public long getUnreadNotificationsCount() { return unreadNotificationsCount; }
    public void setUnreadNotificationsCount(long unreadNotificationsCount) { this.unreadNotificationsCount = unreadNotificationsCount; }
}
