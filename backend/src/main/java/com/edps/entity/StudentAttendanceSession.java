package com.edps.entity;

import com.edps.entity.enums.AttendanceStatus;

import javax.persistence.*;
import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Objects;

/**
 * Entity representing an individual lecture session attendance record for a student.
 * Tracks session-level status (PRESENT, ABSENT, LATE), date, session time slot, and authorized faculty.
 */
@Entity
@Table(name = "student_attendance_sessions", uniqueConstraints = {
    @UniqueConstraint(name = "uq_student_subject_date_slot", columnNames = {"student_id", "subject_id", "attendance_date", "session_slot"})
}, indexes = {
    @Index(name = "idx_att_student_date", columnList = "student_id, attendance_date"),
    @Index(name = "idx_att_subject_div", columnList = "subject_id, division_id"),
    @Index(name = "idx_att_date_slot", columnList = "attendance_date, session_slot")
})
public class StudentAttendanceSession implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "subject_id", nullable = false)
    private Subject subject;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "division_id", nullable = false)
    private Division division;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "semester_id", nullable = false)
    private Semester semester;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "faculty_id", nullable = false)
    private User faculty;

    @Column(name = "attendance_date", nullable = false)
    private LocalDate attendanceDate;

    @Column(name = "session_slot", nullable = false, length = 50)
    private String sessionSlot;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private AttendanceStatus status = AttendanceStatus.PRESENT;

    @Column(name = "remarks", length = 255)
    private String remarks;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "classroom_session_id")
    private ClassroomAttendanceSession classroomSession;

    @Enumerated(EnumType.STRING)
    @Column(name = "attendance_method", length = 32)
    private com.edps.entity.enums.AttendanceMethod attendanceMethod;

    @Column(name = "verification_status", length = 32)
    private String verificationStatus;

    @Column(name = "distance_meters")
    private Double distanceMeters;

    @Column(name = "gps_accuracy")
    private Double gpsAccuracy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "audited_by")
    private User auditedBy;

    @Column(name = "audited_at")
    private LocalDateTime auditedAt;

    @Column(name = "audit_reason", length = 255)
    private String auditReason;

    @Enumerated(EnumType.STRING)
    @Column(name = "previous_status", length = 20)
    private AttendanceStatus previousStatus;

    @Column(name = "recorded_at", updatable = false)
    private LocalDateTime recordedAt;

    public StudentAttendanceSession() {
    }

    public StudentAttendanceSession(Student student, Subject subject, Division division,
                                   Semester semester, User faculty, LocalDate attendanceDate,
                                   String sessionSlot, AttendanceStatus status, String remarks) {
        this.student = student;
        this.subject = subject;
        this.division = division;
        this.semester = semester;
        this.faculty = faculty;
        this.attendanceDate = attendanceDate;
        this.sessionSlot = sessionSlot;
        this.status = status != null ? status : AttendanceStatus.PRESENT;
        this.remarks = remarks;
    }

    @PrePersist
    protected void onCreate() {
        this.recordedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Student getStudent() {
        return student;
    }

    public void setStudent(Student student) {
        this.student = student;
    }

    public Subject getSubject() {
        return subject;
    }

    public void setSubject(Subject subject) {
        this.subject = subject;
    }

    public Division getDivision() {
        return division;
    }

    public void setDivision(Division division) {
        this.division = division;
    }

    public Semester getSemester() {
        return semester;
    }

    public void setSemester(Semester semester) {
        this.semester = semester;
    }

    public User getFaculty() {
        return faculty;
    }

    public void setFaculty(User faculty) {
        this.faculty = faculty;
    }

    public LocalDate getAttendanceDate() {
        return attendanceDate;
    }

    public void setAttendanceDate(LocalDate attendanceDate) {
        this.attendanceDate = attendanceDate;
    }

    public String getSessionSlot() {
        return sessionSlot;
    }

    public void setSessionSlot(String sessionSlot) {
        this.sessionSlot = sessionSlot;
    }

    public AttendanceStatus getStatus() {
        return status;
    }

    public void setStatus(AttendanceStatus status) {
        this.status = status;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }

    public LocalDateTime getRecordedAt() {
        return recordedAt;
    }

    public void setRecordedAt(LocalDateTime recordedAt) {
        this.recordedAt = recordedAt;
    }

    public ClassroomAttendanceSession getClassroomSession() {
        return classroomSession;
    }

    public void setClassroomSession(ClassroomAttendanceSession classroomSession) {
        this.classroomSession = classroomSession;
    }

    public com.edps.entity.enums.AttendanceMethod getAttendanceMethod() {
        return attendanceMethod;
    }

    public void setAttendanceMethod(com.edps.entity.enums.AttendanceMethod attendanceMethod) {
        this.attendanceMethod = attendanceMethod;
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

    public User getAuditedBy() {
        return auditedBy;
    }

    public void setAuditedBy(User auditedBy) {
        this.auditedBy = auditedBy;
    }

    public LocalDateTime getAuditedAt() {
        return auditedAt;
    }

    public void setAuditedAt(LocalDateTime auditedAt) {
        this.auditedAt = auditedAt;
    }

    public String getAuditReason() {
        return auditReason;
    }

    public void setAuditReason(String auditReason) {
        this.auditReason = auditReason;
    }

    public AttendanceStatus getPreviousStatus() {
        return previousStatus;
    }

    public void setPreviousStatus(AttendanceStatus previousStatus) {
        this.previousStatus = previousStatus;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        StudentAttendanceSession that = (StudentAttendanceSession) o;
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
}
