package com.edps.dto.intervention;

import com.edps.entity.enums.ImprovementStatus;
import com.edps.entity.enums.InterventionStatus;
import com.edps.entity.enums.InterventionType;

import java.io.Serializable;
import java.time.LocalDate;

public class InterventionUpdateDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private InterventionType interventionType;
    private String title;
    private String actionPlan;
    private LocalDate scheduledDate;
    private LocalDate conductedDate;
    private LocalDate followUpDate;
    private InterventionStatus status;
    private ImprovementStatus improvementStatus;
    private String facultyRemarks;

    public InterventionUpdateDTO() {}

    public InterventionType getInterventionType() { return interventionType; }
    public void setInterventionType(InterventionType interventionType) { this.interventionType = interventionType; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getActionPlan() { return actionPlan; }
    public void setActionPlan(String actionPlan) { this.actionPlan = actionPlan; }

    public LocalDate getScheduledDate() { return scheduledDate; }
    public void setScheduledDate(LocalDate scheduledDate) { this.scheduledDate = scheduledDate; }

    public LocalDate getConductedDate() { return conductedDate; }
    public void setConductedDate(LocalDate conductedDate) { this.conductedDate = conductedDate; }

    public LocalDate getFollowUpDate() { return followUpDate; }
    public void setFollowUpDate(LocalDate followUpDate) { this.followUpDate = followUpDate; }

    public InterventionStatus getStatus() { return status; }
    public void setStatus(InterventionStatus status) { this.status = status; }

    public ImprovementStatus getImprovementStatus() { return improvementStatus; }
    public void setImprovementStatus(ImprovementStatus improvementStatus) { this.improvementStatus = improvementStatus; }

    public String getFacultyRemarks() { return facultyRemarks; }
    public void setFacultyRemarks(String facultyRemarks) { this.facultyRemarks = facultyRemarks; }
}
