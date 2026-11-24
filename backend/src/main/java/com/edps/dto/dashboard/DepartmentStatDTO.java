package com.edps.dto.dashboard;

import java.io.Serializable;

public class DepartmentStatDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long departmentId;
    private String departmentCode;
    private String departmentName;
    private long totalStudents;
    private long lowRiskCount;
    private long mediumRiskCount;
    private long highRiskCount;
    private double averageAttendance;
    private double averageCgpa;

    public DepartmentStatDTO() {}

    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }

    public String getDepartmentCode() { return departmentCode; }
    public void setDepartmentCode(String departmentCode) { this.departmentCode = departmentCode; }

    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }

    public long getTotalStudents() { return totalStudents; }
    public void setTotalStudents(long totalStudents) { this.totalStudents = totalStudents; }

    public long getLowRiskCount() { return lowRiskCount; }
    public void setLowRiskCount(long lowRiskCount) { this.lowRiskCount = lowRiskCount; }

    public long getMediumRiskCount() { return mediumRiskCount; }
    public void setMediumRiskCount(long mediumRiskCount) { this.mediumRiskCount = mediumRiskCount; }

    public long getHighRiskCount() { return highRiskCount; }
    public void setHighRiskCount(long highRiskCount) { this.highRiskCount = highRiskCount; }

    public double getAverageAttendance() { return averageAttendance; }
    public void setAverageAttendance(double averageAttendance) { this.averageAttendance = averageAttendance; }

    public double getAverageCgpa() { return averageCgpa; }
    public void setAverageCgpa(double averageCgpa) { this.averageCgpa = averageCgpa; }
}
