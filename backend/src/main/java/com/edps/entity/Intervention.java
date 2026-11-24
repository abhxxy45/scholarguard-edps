package com.edps.entity;

import com.edps.entity.enums.ImprovementStatus;
import com.edps.entity.enums.InterventionStatus;
import com.edps.entity.enums.InterventionType;

import javax.persistence.*;
import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@Table(name = "interventions")
public class Intervention implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "faculty_id", nullable = false)
    private User faculty;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "prediction_id")
    private MLPrediction prediction;

    @Enumerated(EnumType.STRING)
    @Column(name = "intervention_type", nullable = false, length = 50)
    private InterventionType interventionType;

    @Column(name = "title", length = 200)
    private String title;

    @Column(name = "action_plan", nullable = false, columnDefinition = "TEXT")
    private String actionPlan;

    @Column(name = "scheduled_date", nullable = false)
    private LocalDate scheduledDate;

    @Column(name = "conducted_date")
    private LocalDate conductedDate;

    @Column(name = "follow_up_date")
    private LocalDate followUpDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    private InterventionStatus status = InterventionStatus.SCHEDULED;

    @Enumerated(EnumType.STRING)
    @Column(name = "improvement_status", nullable = false, length = 50)
    private ImprovementStatus improvementStatus = ImprovementStatus.PENDING_EVALUATION;

    @Column(name = "faculty_remarks", columnDefinition = "TEXT")
    private String facultyRemarks;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public Intervention() {
    }

    public Intervention(Student student, User faculty, MLPrediction prediction,
                        InterventionType interventionType, String actionPlan,
                        LocalDate scheduledDate, InterventionStatus status,
                        ImprovementStatus improvementStatus, String facultyRemarks) {
        this.student = student;
        this.faculty = faculty;
        this.prediction = prediction;
        this.interventionType = interventionType;
        this.actionPlan = actionPlan;
        this.scheduledDate = scheduledDate;
        this.status = status != null ? status : InterventionStatus.SCHEDULED;
        this.improvementStatus = improvementStatus != null ? improvementStatus : ImprovementStatus.PENDING_EVALUATION;
        this.facultyRemarks = facultyRemarks;
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.status == null) {
            this.status = InterventionStatus.SCHEDULED;
        }
        if (this.improvementStatus == null) {
            this.improvementStatus = ImprovementStatus.PENDING_EVALUATION;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Student getStudent() {
        return student;
    }

    public void setStudent(Student student) {
        this.student = student;
    }

    public User getFaculty() {
        return faculty;
    }

    public void setFaculty(User faculty) {
        this.faculty = faculty;
    }

    public MLPrediction getPrediction() {
        return prediction;
    }

    public void setPrediction(MLPrediction prediction) {
        this.prediction = prediction;
    }

    public InterventionType getInterventionType() {
        return interventionType;
    }

    public void setInterventionType(InterventionType interventionType) {
        this.interventionType = interventionType;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getActionPlan() {
        return actionPlan;
    }

    public void setActionPlan(String actionPlan) {
        this.actionPlan = actionPlan;
    }

    public LocalDate getScheduledDate() {
        return scheduledDate;
    }

    public void setScheduledDate(LocalDate scheduledDate) {
        this.scheduledDate = scheduledDate;
    }

    public LocalDate getConductedDate() {
        return conductedDate;
    }

    public void setConductedDate(LocalDate conductedDate) {
        this.conductedDate = conductedDate;
    }

    public LocalDate getFollowUpDate() {
        return followUpDate;
    }

    public void setFollowUpDate(LocalDate followUpDate) {
        this.followUpDate = followUpDate;
    }

    public InterventionStatus getStatus() {
        return status;
    }

    public void setStatus(InterventionStatus status) {
        this.status = status;
    }

    public ImprovementStatus getImprovementStatus() {
        return improvementStatus;
    }

    public void setImprovementStatus(ImprovementStatus improvementStatus) {
        this.improvementStatus = improvementStatus;
    }

    public String getFacultyRemarks() {
        return facultyRemarks;
    }

    public void setFacultyRemarks(String facultyRemarks) {
        this.facultyRemarks = facultyRemarks;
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
        Intervention that = (Intervention) o;
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
}
