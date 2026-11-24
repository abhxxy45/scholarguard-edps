package com.edps.dto.auth;

import javax.validation.constraints.NotBlank;
import java.io.Serializable;

/**
 * Dedicated credentials payload for Faculty & Counselor portal authentication.
 * Requires Faculty Full Name and Faculty ID Number.
 */
public class FacultyLoginRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    @NotBlank(message = "Faculty Full Name is required")
    private String fullName;

    @NotBlank(message = "Faculty ID Number is required")
    private String facultyId;

    public FacultyLoginRequest() {
    }

    public FacultyLoginRequest(String fullName, String facultyId) {
        this.fullName = fullName;
        this.facultyId = facultyId;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getFacultyId() {
        return facultyId;
    }

    public void setFacultyId(String facultyId) {
        this.facultyId = facultyId;
    }
}
