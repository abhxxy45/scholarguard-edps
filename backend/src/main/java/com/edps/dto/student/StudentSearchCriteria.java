package com.edps.dto.student;

import com.edps.entity.enums.FeeStatus;

import java.io.Serializable;

public class StudentSearchCriteria implements Serializable {
    private static final long serialVersionUID = 1L;

    private String search;
    private Long departmentId;
    private Long courseId;
    private Long semesterId;
    private Long divisionId;
    private FeeStatus feeStatus;

    public StudentSearchCriteria() {
    }

    public StudentSearchCriteria(String search, Long departmentId, Long courseId, Long semesterId, Long divisionId, FeeStatus feeStatus) {
        this.search = search;
        this.departmentId = departmentId;
        this.courseId = courseId;
        this.semesterId = semesterId;
        this.divisionId = divisionId;
        this.feeStatus = feeStatus;
    }

    public String getSearch() {
        return search;
    }

    public void setSearch(String search) {
        this.search = search;
    }

    public Long getDepartmentId() {
        return departmentId;
    }

    public void setDepartmentId(Long departmentId) {
        this.departmentId = departmentId;
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public Long getSemesterId() {
        return semesterId;
    }

    public void setSemesterId(Long semesterId) {
        this.semesterId = semesterId;
    }

    public Long getDivisionId() {
        return divisionId;
    }

    public void setDivisionId(Long divisionId) {
        this.divisionId = divisionId;
    }

    public FeeStatus getFeeStatus() {
        return feeStatus;
    }

    public void setFeeStatus(FeeStatus feeStatus) {
        this.feeStatus = feeStatus;
    }
}
