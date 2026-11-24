package com.edps.dto.auth;

import javax.validation.constraints.NotBlank;
import java.io.Serializable;

/**
 * Dedicated credentials payload for Student portal authentication.
 * Requires Student Full Name and Official Roll Number.
 */
public class StudentLoginRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    @NotBlank(message = "Student Full Name is required")
    private String fullName;

    @NotBlank(message = "Roll Number is required")
    private String rollNumber;

    public StudentLoginRequest() {
    }

    public StudentLoginRequest(String fullName, String rollNumber) {
        this.fullName = fullName;
        this.rollNumber = rollNumber;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getRollNumber() {
        return rollNumber;
    }

    public void setRollNumber(String rollNumber) {
        this.rollNumber = rollNumber;
    }
}
