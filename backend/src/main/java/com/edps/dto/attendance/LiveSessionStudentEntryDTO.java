package com.edps.dto.attendance;

import java.io.Serializable;
import java.time.LocalDateTime;

public class LiveSessionStudentEntryDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long studentId;
    private String rollNumber;
    private String studentName;
    private String status; // PRESENT, LATE, ABSENT, PENDING, OUTSIDE_ZONE, REJECTED
    private String verificationStatus; // VERIFIED, OUTSIDE_ZONE, POOR_ACCURACY, MANUAL_OVERRIDE, PENDING
    private Double distanceMeters;
    private Double gpsAccuracy;
    private String method;
    private LocalDateTime recordedAt;
    private String auditedBy;
    private String auditReason;

    public LiveSessionStudentEntryDTO() {}

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public String getRollNumber() {
        return rollNumber;
    }

    public void setRollNumber(String rollNumber) {
        this.rollNumber = rollNumber;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getVerificationStatus() {
        return verificationStatus;
    }

    public void setVerificationStatus(String verificationStatus) {
        this.verificationStatus = verificationStatus;
    }

    public Double getDistanceMeters() {
        return distanceMeters;
    }

    public void setDistanceMeters(Double distanceMeters) {
        this.distanceMeters = distanceMeters;
    }

    public Double getGpsAccuracy() {
        return gpsAccuracy;
    }

    public void setGpsAccuracy(Double gpsAccuracy) {
        this.gpsAccuracy = gpsAccuracy;
    }

    public String getMethod() {
        return method;
    }

    public void setMethod(String method) {
        this.method = method;
    }

    public LocalDateTime getRecordedAt() {
        return recordedAt;
    }

    public void setRecordedAt(LocalDateTime recordedAt) {
        this.recordedAt = recordedAt;
    }

    public String getAuditedBy() {
        return auditedBy;
    }

    public void setAuditedBy(String auditedBy) {
        this.auditedBy = auditedBy;
    }

    public String getAuditReason() {
        return auditReason;
    }

    public void setAuditReason(String auditReason) {
        this.auditReason = auditReason;
    }
}
