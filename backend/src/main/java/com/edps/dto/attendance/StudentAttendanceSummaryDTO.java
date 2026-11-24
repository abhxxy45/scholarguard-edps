package com.edps.dto.attendance;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.List;

public class StudentAttendanceSummaryDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long studentId;
    private String studentName;
    private String rollNumber;
    private String divisionName;
    private Integer semesterNumber;
    private String courseName;
    private double overallPercentage;
    private int totalClasses;
    private int presentCount;
    private int absentCount;
    private int lateCount;
    private String overallStatus; // REGULAR, WARNING, CRITICAL
    private List<SubjectAttendanceSummaryDTO> subjectSummaries = new ArrayList<>();
    private List<AttendanceSessionDTO> recentSessions = new ArrayList<>();

    public StudentAttendanceSummaryDTO() {}

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getRollNumber() { return rollNumber; }
    public void setRollNumber(String rollNumber) { this.rollNumber = rollNumber; }

    public String getDivisionName() { return divisionName; }
    public void setDivisionName(String divisionName) { this.divisionName = divisionName; }

    public Integer getSemesterNumber() { return semesterNumber; }
    public void setSemesterNumber(Integer semesterNumber) { this.semesterNumber = semesterNumber; }

    public String getCourseName() { return courseName; }
    public void setCourseName(String courseName) { this.courseName = courseName; }

    public double getOverallPercentage() { return overallPercentage; }
    public void setOverallPercentage(double overallPercentage) { this.overallPercentage = overallPercentage; }

    public int getTotalClasses() { return totalClasses; }
    public void setTotalClasses(int totalClasses) { this.totalClasses = totalClasses; }

    public int getPresentCount() { return presentCount; }
    public void setPresentCount(int presentCount) { this.presentCount = presentCount; }

    public int getAbsentCount() { return absentCount; }
    public void setAbsentCount(int absentCount) { this.absentCount = absentCount; }

    public int getLateCount() { return lateCount; }
    public void setLateCount(int lateCount) { this.lateCount = lateCount; }

    public String getOverallStatus() { return overallStatus; }
    public void setOverallStatus(String overallStatus) { this.overallStatus = overallStatus; }

    public List<SubjectAttendanceSummaryDTO> getSubjectSummaries() { return subjectSummaries; }
    public void setSubjectSummaries(List<SubjectAttendanceSummaryDTO> subjectSummaries) { this.subjectSummaries = subjectSummaries; }

    public List<AttendanceSessionDTO> getRecentSessions() { return recentSessions; }
    public void setRecentSessions(List<AttendanceSessionDTO> recentSessions) { this.recentSessions = recentSessions; }
}
