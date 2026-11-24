package com.edps.dto.attendance;

import com.edps.entity.enums.AttendanceStatus;

import javax.validation.constraints.NotNull;
import java.io.Serializable;

public class ManualAttendanceOverrideDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @NotNull(message = "Student ID is required")
    private Long studentId;

    @NotNull(message = "Status is required")
    private AttendanceStatus status;

    private String reason;

    public ManualAttendanceOverrideDTO() {}

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public AttendanceStatus getStatus() {
        return status;
    }

    public void setStatus(AttendanceStatus status) {
        this.status = status;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }
}
