package com.edps.dto.intervention;

import com.edps.entity.enums.ImprovementStatus;
import com.edps.entity.enums.InterventionStatus;

import java.io.Serializable;
import java.time.LocalDate;
import javax.validation.constraints.NotNull;

public class InterventionProgressUpdateDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    @NotNull(message = "Intervention status is required")
    private InterventionStatus status;

    private ImprovementStatus improvementStatus;
    private LocalDate conductedDate;
    private LocalDate followUpDate;
    private String facultyRemarks;

    public InterventionProgressUpdateDTO() {}

    public InterventionStatus getStatus() { return status; }
    public void setStatus(InterventionStatus status) { this.status = status; }

    public ImprovementStatus getImprovementStatus() { return improvementStatus; }
    public void setImprovementStatus(ImprovementStatus improvementStatus) { this.improvementStatus = improvementStatus; }

    public LocalDate getConductedDate() { return conductedDate; }
    public void setConductedDate(LocalDate conductedDate) { this.conductedDate = conductedDate; }

    public LocalDate getFollowUpDate() { return followUpDate; }
    public void setFollowUpDate(LocalDate followUpDate) { this.followUpDate = followUpDate; }

    public String getFacultyRemarks() { return facultyRemarks; }
    public void setFacultyRemarks(String facultyRemarks) { this.facultyRemarks = facultyRemarks; }
}
