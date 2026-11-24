package com.edps.entity;

import javax.persistence.*;
import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@Table(name = "subjects", uniqueConstraints = {
    @UniqueConstraint(name = "uq_semester_subject_code", columnNames = {"semester_id", "subject_code"})
})
public class Subject implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "semester_id", nullable = false)
    private Semester semester;

    @Column(name = "subject_code", nullable = false, length = 30)
    private String subjectCode;

    @Column(name = "subject_name", nullable = false, length = 150)
    private String subjectName;

    @Column(name = "credits", nullable = false)
    private Integer credits = 3;

    @Column(name = "category", length = 60)
    private String category = "Major";

    @Column(name = "elective_group", length = 60)
    private String electiveGroup;

    @Column(name = "is_practical", nullable = false)
    private Boolean isPractical = false;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public Subject() {
    }

    public Subject(Semester semester, String subjectCode, String subjectName, Integer credits, Boolean isPractical) {
        this.semester = semester;
        this.subjectCode = subjectCode;
        this.subjectName = subjectName;
        this.credits = credits != null ? credits : 3;
        this.isPractical = isPractical != null ? isPractical : false;
        this.category = "Major";
    }

    public Subject(Semester semester, String subjectCode, String subjectName, Integer credits, String category, String electiveGroup, Boolean isPractical) {
        this.semester = semester;
        this.subjectCode = subjectCode;
        this.subjectName = subjectName;
        this.credits = credits != null ? credits : 3;
        this.category = category != null ? category : "Major";
        this.electiveGroup = electiveGroup;
        this.isPractical = isPractical != null ? isPractical : false;
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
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

    public Semester getSemester() {
        return semester;
    }

    public void setSemester(Semester semester) {
        this.semester = semester;
    }

    public String getSubjectCode() {
        return subjectCode;
    }

    public void setSubjectCode(String subjectCode) {
        this.subjectCode = subjectCode;
    }

    public String getSubjectName() {
        return subjectName;
    }

    public void setSubjectName(String subjectName) {
        this.subjectName = subjectName;
    }

    public Integer getCredits() {
        return credits;
    }

    public void setCredits(Integer credits) {
        this.credits = credits;
    }

    public Boolean getIsPractical() {
        return isPractical;
    }

    public void setIsPractical(Boolean isPractical) {
        this.isPractical = isPractical;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getElectiveGroup() {
        return electiveGroup;
    }

    public void setElectiveGroup(String electiveGroup) {
        this.electiveGroup = electiveGroup;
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
        Subject subject = (Subject) o;
        return Objects.equals(id, subject.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
}
