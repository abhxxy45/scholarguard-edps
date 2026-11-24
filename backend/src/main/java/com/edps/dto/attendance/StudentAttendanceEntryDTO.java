package com.edps.dto.attendance;

import com.edps.entity.enums.AttendanceStatus;
import javax.validation.constraints.NotNull;
import java.io.Serializable;

public class StudentAttendanceEntryDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    @NotNull(message = "Student ID is required")
    private Long studentId;

    private String rollNumber;
    private String studentName;

    @NotNull(message = "Attendance status is required (PRESENT, ABSENT, LATE)")
    private AttendanceStatus status;

    private String remarks;

    public StudentAttendanceEntryDTO() {}

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public String getRollNumber() { return rollNumber; }
    public void setRollNumber(String rollNumber) { this.rollNumber = rollNumber; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public AttendanceStatus getStatus() { return status; }
    public void setStatus(AttendanceStatus status) { this.status = status; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
}
