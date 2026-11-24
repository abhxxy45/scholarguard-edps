package com.edps.dto.admin;

import java.io.Serializable;

public class AdminSettingsDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private String academicYear = "2026-2027";
    private String activeSemester = "Semester 4 (Even Term)";
    private String institutionName = "Institute of Engineering & Technology";
    private String systemName = "Early Dropout Prediction System (EDPS)";
    private String mlModelName = "K-Nearest Neighbors (KNN)";
    private String mlModelVersion = "v1.0.0-KNN";
    private int mlFeatureCount = 12;
    private double highRiskThreshold = 65.0;
    private boolean autoAlertEnabled = true;
    private int deduplicationHours = 24;

    public AdminSettingsDTO() {}

    public String getAcademicYear() {
        return academicYear;
    }

    public void setAcademicYear(String academicYear) {
        this.academicYear = academicYear;
    }

    public String getActiveSemester() {
        return activeSemester;
    }

    public void setActiveSemester(String activeSemester) {
        this.activeSemester = activeSemester;
    }

    public String getInstitutionName() {
        return institutionName;
    }

    public void setInstitutionName(String institutionName) {
        this.institutionName = institutionName;
    }

    public String getSystemName() {
        return systemName;
    }

    public void setSystemName(String systemName) {
        this.systemName = systemName;
    }

    public String getMlModelName() {
        return mlModelName;
    }

    public void setMlModelName(String mlModelName) {
        this.mlModelName = mlModelName;
    }

    public String getMlModelVersion() {
        return mlModelVersion;
    }

    public void setMlModelVersion(String mlModelVersion) {
        this.mlModelVersion = mlModelVersion;
    }

    public int getMlFeatureCount() {
        return mlFeatureCount;
    }

    public void setMlFeatureCount(int mlFeatureCount) {
        this.mlFeatureCount = mlFeatureCount;
    }

    public double getHighRiskThreshold() {
        return highRiskThreshold;
    }

    public void setHighRiskThreshold(double highRiskThreshold) {
        this.highRiskThreshold = highRiskThreshold;
    }

    public boolean isAutoAlertEnabled() {
        return autoAlertEnabled;
    }

    public void setAutoAlertEnabled(boolean autoAlertEnabled) {
        this.autoAlertEnabled = autoAlertEnabled;
    }

    public int getDeduplicationHours() {
        return deduplicationHours;
    }

    public void setDeduplicationHours(int deduplicationHours) {
        this.deduplicationHours = deduplicationHours;
    }
}
