package com.edps.dto.intervention;

import com.edps.entity.enums.InterventionType;

import java.io.Serializable;
import java.time.LocalDate;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;

public class InterventionRequestDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    @NotNull(message = "Student ID is required")
    private Long studentId;

    private Long predictionId;

    @NotNull(message = "Intervention type is required")
    private InterventionType interventionType;

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Action plan description is required")
    private String actionPlan;

    @NotNull(message = "Scheduled date is required")
    private LocalDate scheduledDate;

    private LocalDate followUpDate;

    private String facultyRemarks;

    public InterventionRequestDTO() {}

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public Long getPredictionId() { return predictionId; }
    public void setPredictionId(Long predictionId) { this.predictionId = predictionId; }

    public InterventionType getInterventionType() { return interventionType; }
    public void setInterventionType(InterventionType interventionType) { this.interventionType = interventionType; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getActionPlan() { return actionPlan; }
    public void setActionPlan(String actionPlan) { this.actionPlan = actionPlan; }

    public LocalDate getScheduledDate() { return scheduledDate; }
    public void setScheduledDate(LocalDate scheduledDate) { this.scheduledDate = scheduledDate; }

    public LocalDate getFollowUpDate() { return followUpDate; }
    public void setFollowUpDate(LocalDate followUpDate) { this.followUpDate = followUpDate; }

    public String getFacultyRemarks() { return facultyRemarks; }
    public void setFacultyRemarks(String facultyRemarks) { this.facultyRemarks = facultyRemarks; }
}
