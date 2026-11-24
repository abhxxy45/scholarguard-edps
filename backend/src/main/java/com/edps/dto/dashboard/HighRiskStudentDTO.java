package com.edps.dto.dashboard;

import java.io.Serializable;
import java.time.LocalDateTime;

public class HighRiskStudentDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long studentId;
    private String studentName;
    private String enrollmentNumber;
    private String rollNumber;
    private String departmentCode;
    private Integer semesterNumber;
    private String divisionName;
    private double dropoutProbability;
    private double attendancePercentage;
    private double currentCgpa;
    private int activeBacklogs;
    private Long latestPredictionId;
    private LocalDateTime assessedDate;
    private long activeInterventionsCount;

    public HighRiskStudentDTO() {}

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

    public Integer getSemesterNumber() { return semesterNumber; }
    public void setSemesterNumber(Integer semesterNumber) { this.semesterNumber = semesterNumber; }

    public String getDivisionName() { return divisionName; }
    public void setDivisionName(String divisionName) { this.divisionName = divisionName; }

    public double getDropoutProbability() { return dropoutProbability; }
    public void setDropoutProbability(double dropoutProbability) { this.dropoutProbability = dropoutProbability; }

    public double getAttendancePercentage() { return attendancePercentage; }
    public void setAttendancePercentage(double attendancePercentage) { this.attendancePercentage = attendancePercentage; }

    public double getCurrentCgpa() { return currentCgpa; }
    public void setCurrentCgpa(double currentCgpa) { this.currentCgpa = currentCgpa; }

    public int getActiveBacklogs() { return activeBacklogs; }
    public void setActiveBacklogs(int activeBacklogs) { this.activeBacklogs = activeBacklogs; }

    public Long getLatestPredictionId() { return latestPredictionId; }
    public void setLatestPredictionId(Long latestPredictionId) { this.latestPredictionId = latestPredictionId; }

    public LocalDateTime getAssessedDate() { return assessedDate; }
    public void setAssessedDate(LocalDateTime assessedDate) { this.assessedDate = assessedDate; }

    public long getActiveInterventionsCount() { return activeInterventionsCount; }
    public void setActiveInterventionsCount(long activeInterventionsCount) { this.activeInterventionsCount = activeInterventionsCount; }
}
