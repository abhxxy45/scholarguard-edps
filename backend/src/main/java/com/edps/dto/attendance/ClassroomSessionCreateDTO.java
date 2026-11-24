package com.edps.dto.attendance;

import com.edps.entity.enums.AttendanceMethod;

import javax.validation.constraints.NotNull;
import java.io.Serializable;

public class ClassroomSessionCreateDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @NotNull(message = "Course ID is required")
    private Long courseId;

    @NotNull(message = "Division ID is required")
    private Long divisionId;

    @NotNull(message = "Semester ID is required")
    private Long semesterId;

    @NotNull(message = "Subject ID is required")
    private Long subjectId;

    private Integer lectureNumber;

    private String room = "Room 204";

    private String sessionSlot = "Lecture 1 (09:00 - 10:00 AM)";

    private AttendanceMethod attendanceMethod = AttendanceMethod.LIVE_CLASSROOM;

    private Integer durationMinutes = 15;

    private Double latitude;

    private Double longitude;

    private Integer radiusMeters = 50;

    private String notes;

    public ClassroomSessionCreateDTO() {}

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public Long getDivisionId() {
        return divisionId;
    }

    public void setDivisionId(Long divisionId) {
        this.divisionId = divisionId;
    }

    public Long getSemesterId() {
        return semesterId;
    }

    public void setSemesterId(Long semesterId) {
        this.semesterId = semesterId;
    }

    public Long getSubjectId() {
        return subjectId;
    }

    public void setSubjectId(Long subjectId) {
        this.subjectId = subjectId;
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
}
