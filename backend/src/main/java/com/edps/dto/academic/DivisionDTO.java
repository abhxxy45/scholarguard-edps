package com.edps.dto.academic;

import java.io.Serializable;
import java.util.HashMap;
import java.util.Map;

public class DivisionDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;
    private Long semesterId;
    private Integer semesterNumber;
    private String courseName;
    private String courseCode;
    private String divisionName;
    private String roomNumber;
    private Integer capacity = 60;

    public DivisionDTO() {
    }

    public DivisionDTO(Long id, Long semesterId, Integer semesterNumber, String divisionName, String roomNumber) {
        this.id = id;
        this.semesterId = semesterId;
        this.semesterNumber = semesterNumber;
        this.divisionName = divisionName;
        this.roomNumber = roomNumber;
    }

    public DivisionDTO(Long id, Long semesterId, Integer semesterNumber, String courseName, String courseCode,
                       String divisionName, String roomNumber, Integer capacity) {
        this.id = id;
        this.semesterId = semesterId;
        this.semesterNumber = semesterNumber;
        this.courseName = courseName;
        this.courseCode = courseCode;
        this.divisionName = divisionName;
        this.roomNumber = roomNumber;
        this.capacity = capacity != null ? capacity : 60;
    }

    /**
     * Compatibility helper returning a nested semester and course object for frontend consumers
     * reading d.semester.semesterNumber or d.semester.course.name.
     */
    public Map<String, Object> getSemester() {
        if (semesterId == null) {
            return null;
        }
        Map<String, Object> semMap = new HashMap<>();
        semMap.put("id", semesterId);
        semMap.put("semesterNumber", semesterNumber);
        if (courseName != null || courseCode != null) {
            Map<String, Object> courseMap = new HashMap<>();
            courseMap.put("name", courseName);
            courseMap.put("courseName", courseName);
            courseMap.put("code", courseCode);
            courseMap.put("courseCode", courseCode);
            semMap.put("course", courseMap);
        }
        return semMap;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getSemesterId() {
        return semesterId;
    }

    public void setSemesterId(Long semesterId) {
        this.semesterId = semesterId;
    }

    public Integer getSemesterNumber() {
        return semesterNumber;
    }

    public void setSemesterNumber(Integer semesterNumber) {
        this.semesterNumber = semesterNumber;
    }

    public String getCourseName() {
        return courseName;
    }

    public void setCourseName(String courseName) {
        this.courseName = courseName;
    }

    public String getCourseCode() {
        return courseCode;
    }

    public void setCourseCode(String courseCode) {
        this.courseCode = courseCode;
    }

    public String getDivisionName() {
        return divisionName;
    }

    public String getName() {
        return divisionName;
    }

    public void setDivisionName(String divisionName) {
        this.divisionName = divisionName;
    }

    public String getRoomNumber() {
        return roomNumber;
    }

    public void setRoomNumber(String roomNumber) {
        this.roomNumber = roomNumber;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }
}
