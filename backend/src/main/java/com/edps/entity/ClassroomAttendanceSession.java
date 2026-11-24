package com.edps.entity;

import com.edps.entity.enums.AttendanceMethod;
import com.edps.entity.enums.SessionStatus;

import javax.persistence.*;
import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Objects;

/**
 * Entity representing an active or completed classroom attendance session.
 * Tracks teaching session metadata, live countdown, and optional Radar/GPS verification boundaries.
 */
@Entity
@Table(name = "classroom_attendance_sessions", indexes = {
    @Index(name = "idx_cas_faculty", columnList = "faculty_id"),
    @Index(name = "idx_cas_division_subject", columnList = "division_id, subject_id"),
    @Index(name = "idx_cas_status", columnList = "status"),
    @Index(name = "idx_cas_code", columnList = "session_code")
})
public class ClassroomAttendanceSession implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "session_code", nullable = false, unique = true, length = 32)
    private String sessionCode;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "faculty_id", nullable = false)
    private User faculty;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "division_id", nullable = false)
    private Division division;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "semester_id", nullable = false)
    private Semester semester;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "subject_id", nullable = false)
    private Subject subject;

    @Column(name = "session_date", nullable = false)
    private LocalDate sessionDate;

    @Column(name = "session_slot", nullable = false, length = 64)
    private String sessionSlot;

    @Enumerated(EnumType.STRING)
    @Column(name = "attendance_method", nullable = false, length = 32)
    private AttendanceMethod attendanceMethod = AttendanceMethod.LIVE_CLASSROOM;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private SessionStatus status = SessionStatus.ACTIVE;

    @Column(name = "start_time", nullable = false)
    private LocalDateTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalDateTime endTime;

    @Column(name = "duration_minutes", nullable = false)
    private Integer durationMinutes = 15;

    @Column(name = "latitude")
    private Double latitude;

    @Column(name = "longitude")
    private Double longitude;

    @Column(name = "radius_meters")
    private Integer radiusMeters = 50;

    @Column(name = "lecture_number")
    private Integer lectureNumber;

    @Column(name = "room", length = 100)
    private String room;

    @Column(name = "notes", length = 500)
    private String notes;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public ClassroomAttendanceSession() {}

    public ClassroomAttendanceSession(String sessionCode, User faculty, Course course,
                                     Division division, Semester semester, Subject subject,
                                     LocalDate sessionDate, String sessionSlot,
                                     AttendanceMethod attendanceMethod, Integer durationMinutes,
                                     Double latitude, Double longitude, Integer radiusMeters,
                                     String notes) {
        this.sessionCode = sessionCode;
        this.faculty = faculty;
        this.course = course;
        this.division = division;
        this.semester = semester;
        this.subject = subject;
        this.sessionDate = sessionDate;
        this.sessionSlot = sessionSlot;
        this.attendanceMethod = attendanceMethod != null ? attendanceMethod : AttendanceMethod.LIVE_CLASSROOM;
        this.durationMinutes = durationMinutes != null && durationMinutes > 0 ? durationMinutes : 15;
        this.latitude = latitude;
        this.longitude = longitude;
        this.radiusMeters = radiusMeters != null && radiusMeters > 0 ? radiusMeters : 50;
        this.notes = notes;
        this.status = SessionStatus.ACTIVE;
        this.startTime = LocalDateTime.now();
        this.endTime = this.startTime.plusMinutes(this.durationMinutes);
    }

    public ClassroomAttendanceSession(String sessionCode, User faculty, Course course,
                                      Division division, Semester semester, Subject subject,
                                      LocalDate sessionDate, String sessionSlot,
                                      AttendanceMethod attendanceMethod, Integer durationMinutes,
                                      Double latitude, Double longitude, Integer radiusMeters,
                                      String notes, Integer lectureNumber, String room) {
        this(sessionCode, faculty, course, division, semester, subject, sessionDate, sessionSlot,
             attendanceMethod, durationMinutes, latitude, longitude, radiusMeters, notes);
        this.lectureNumber = lectureNumber;
        this.room = room;
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.startTime == null) {
            this.startTime = LocalDateTime.now();
        }
        if (this.endTime == null && this.durationMinutes != null) {
            this.endTime = this.startTime.plusMinutes(this.durationMinutes);
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public boolean isExpired() {
        return LocalDateTime.now().isAfter(this.endTime);
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getSessionCode() {
        return sessionCode;
    }

    public void setSessionCode(String sessionCode) {
        this.sessionCode = sessionCode;
    }

    public User getFaculty() {
        return faculty;
    }

    public void setFaculty(User faculty) {
        this.faculty = faculty;
    }

    public Course getCourse() {
        return course;
    }

    public void setCourse(Course course) {
        this.course = course;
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

    public Subject getSubject() {
        return subject;
    }

    public void setSubject(Subject subject) {
        this.subject = subject;
    }

    public LocalDate getSessionDate() {
        return sessionDate;
    }

    public void setSessionDate(LocalDate sessionDate) {
        this.sessionDate = sessionDate;
    }

    public String getSessionSlot() {
        return sessionSlot;
    }

    public void setSessionSlot(String sessionSlot) {
        this.sessionSlot = sessionSlot;
    }

    public AttendanceMethod getAttendanceMethod() {
        return attendanceMethod;
    }

    public void setAttendanceMethod(AttendanceMethod attendanceMethod) {
        this.attendanceMethod = attendanceMethod;
    }

    public SessionStatus getStatus() {
        return status;
    }

    public void setStatus(SessionStatus status) {
        this.status = status;
    }

    public LocalDateTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalDateTime startTime) {
        this.startTime = startTime;
    }

    public LocalDateTime getEndTime() {
        return endTime;
    }

    public void setEndTime(LocalDateTime endTime) {
        this.endTime = endTime;
    }

    public Integer getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(Integer durationMinutes) {
        this.durationMinutes = durationMinutes;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public Integer getRadiusMeters() {
        return radiusMeters;
    }

    public void setRadiusMeters(Integer radiusMeters) {
        this.radiusMeters = radiusMeters;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public Integer getLectureNumber() {
        return lectureNumber;
    }

    public void setLectureNumber(Integer lectureNumber) {
        this.lectureNumber = lectureNumber;
    }

    public String getRoom() {
        return room;
    }

    public void setRoom(String room) {
        this.room = room;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        ClassroomAttendanceSession that = (ClassroomAttendanceSession) o;
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
}
