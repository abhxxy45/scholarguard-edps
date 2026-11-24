package com.edps.dto.dashboard;

import java.io.Serializable;

public class SemesterTrendDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Integer semesterNumber;
    private Double sgpa;
    private Double cgpa;
    private Integer creditsEarned;
    private Integer creditsRegistered;

    public SemesterTrendDTO() {}

    public SemesterTrendDTO(Integer semesterNumber, Double sgpa, Double cgpa, Integer creditsEarned, Integer creditsRegistered) {
        this.semesterNumber = semesterNumber;
        this.sgpa = sgpa;
        this.cgpa = cgpa;
        this.creditsEarned = creditsEarned;
        this.creditsRegistered = creditsRegistered;
    }

    public Integer getSemesterNumber() { return semesterNumber; }
    public void setSemesterNumber(Integer semesterNumber) { this.semesterNumber = semesterNumber; }

    public Double getSgpa() { return sgpa; }
    public void setSgpa(Double sgpa) { this.sgpa = sgpa; }

    public Double getCgpa() { return cgpa; }
    public void setCgpa(Double cgpa) { this.cgpa = cgpa; }

    public Integer getCreditsEarned() { return creditsEarned; }
    public void setCreditsEarned(Integer creditsEarned) { this.creditsEarned = creditsEarned; }

    public Integer getCreditsRegistered() { return creditsRegistered; }
    public void setCreditsRegistered(Integer creditsRegistered) { this.creditsRegistered = creditsRegistered; }
}
