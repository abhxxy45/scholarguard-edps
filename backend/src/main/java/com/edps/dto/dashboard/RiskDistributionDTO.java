package com.edps.dto.dashboard;

import java.io.Serializable;

public class RiskDistributionDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private long lowRiskCount;
    private long mediumRiskCount;
    private long highRiskCount;
    private long unassessedCount;
    private long totalStudents;

    private double lowRiskPercentage;
    private double mediumRiskPercentage;
    private double highRiskPercentage;

    public RiskDistributionDTO() {}

    public RiskDistributionDTO(long lowRiskCount, long mediumRiskCount, long highRiskCount, long unassessedCount, long totalStudents) {
        this.lowRiskCount = lowRiskCount;
        this.mediumRiskCount = mediumRiskCount;
        this.highRiskCount = highRiskCount;
        this.unassessedCount = unassessedCount;
        this.totalStudents = totalStudents;

        if (totalStudents > 0) {
            this.lowRiskPercentage = Math.round((double) lowRiskCount / totalStudents * 1000.0) / 10.0;
            this.mediumRiskPercentage = Math.round((double) mediumRiskCount / totalStudents * 1000.0) / 10.0;
            this.highRiskPercentage = Math.round((double) highRiskCount / totalStudents * 1000.0) / 10.0;
        }
    }

    public long getLowRiskCount() { return lowRiskCount; }
    public void setLowRiskCount(long lowRiskCount) { this.lowRiskCount = lowRiskCount; }

    public long getMediumRiskCount() { return mediumRiskCount; }
    public void setMediumRiskCount(long mediumRiskCount) { this.mediumRiskCount = mediumRiskCount; }

    public long getHighRiskCount() { return highRiskCount; }
    public void setHighRiskCount(long highRiskCount) { this.highRiskCount = highRiskCount; }

    public long getUnassessedCount() { return unassessedCount; }
    public void setUnassessedCount(long unassessedCount) { this.unassessedCount = unassessedCount; }

    public long getTotalStudents() { return totalStudents; }
    public void setTotalStudents(long totalStudents) { this.totalStudents = totalStudents; }

    public double getLowRiskPercentage() { return lowRiskPercentage; }
    public void setLowRiskPercentage(double lowRiskPercentage) { this.lowRiskPercentage = lowRiskPercentage; }

    public double getMediumRiskPercentage() { return mediumRiskPercentage; }
    public void setMediumRiskPercentage(double mediumRiskPercentage) { this.mediumRiskPercentage = mediumRiskPercentage; }

    public double getHighRiskPercentage() { return highRiskPercentage; }
    public void setHighRiskPercentage(double highRiskPercentage) { this.highRiskPercentage = highRiskPercentage; }
}
