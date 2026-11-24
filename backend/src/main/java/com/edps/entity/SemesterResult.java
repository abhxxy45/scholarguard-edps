package com.edps.entity;

import com.edps.entity.enums.ResultStatus;

import javax.persistence.*;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@Table(name = "semester_results", uniqueConstraints = {
    @UniqueConstraint(name = "uq_student_semester_result", columnNames = {"student_id", "semester_id"})
})
public class SemesterResult implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "semester_id", nullable = false)
    private Semester semester;

    @Column(name = "sgpa", nullable = false, precision = 4, scale = 2)
    private BigDecimal sgpa;

    @Column(name = "cgpa", nullable = false, precision = 4, scale = 2)
    private BigDecimal cgpa;

    @Column(name = "total_credits_earned", nullable = false)
    private Integer totalCreditsEarned;

    @Column(name = "backlogs_count", nullable = false)
    private Integer backlogsCount = 0;

    @Column(name = "backlog_subjects", columnDefinition = "TEXT")
    private String backlogSubjects;

    @Enumerated(EnumType.STRING)
    @Column(name = "result_status", nullable = false, length = 20)
    private ResultStatus resultStatus = ResultStatus.PASS;

    @Column(name = "declared_date")
    private LocalDate declaredDate;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public SemesterResult() {
    }

    public SemesterResult(Student student, Semester semester, BigDecimal sgpa, BigDecimal cgpa,
                          Integer totalCreditsEarned, Integer backlogsCount, ResultStatus resultStatus) {
        this.student = student;
        this.semester = semester;
        this.sgpa = sgpa;
        this.cgpa = cgpa;
        this.totalCreditsEarned = totalCreditsEarned;
        this.backlogsCount = backlogsCount != null ? backlogsCount : 0;
        this.resultStatus = resultStatus != null ? resultStatus : ResultStatus.PASS;
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        if (this.backlogsCount == null) {
            this.backlogsCount = 0;
        }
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

    public Semester getSemester() {
        return semester;
    }

    public void setSemester(Semester semester) {
        this.semester = semester;
    }

    public BigDecimal getSgpa() {
        return sgpa;
    }

    public void setSgpa(BigDecimal sgpa) {
        this.sgpa = sgpa;
    }

    public BigDecimal getCgpa() {
        return cgpa;
    }

    public void setCgpa(BigDecimal cgpa) {
        this.cgpa = cgpa;
    }

    public Integer getTotalCreditsEarned() {
        return totalCreditsEarned;
    }

    public void setTotalCreditsEarned(Integer totalCreditsEarned) {
        this.totalCreditsEarned = totalCreditsEarned;
    }

    public Integer getBacklogsCount() {
        return backlogsCount;
    }

    public void setBacklogsCount(Integer backlogsCount) {
        this.backlogsCount = backlogsCount;
    }

    public String getBacklogSubjects() {
        return backlogSubjects;
    }

    public void setBacklogSubjects(String backlogSubjects) {
        this.backlogSubjects = backlogSubjects;
    }

    public ResultStatus getResultStatus() {
        return resultStatus;
    }

    public void setResultStatus(ResultStatus resultStatus) {
        this.resultStatus = resultStatus;
    }

    public LocalDate getDeclaredDate() {
        return declaredDate;
    }

    public void setDeclaredDate(LocalDate declaredDate) {
        this.declaredDate = declaredDate;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        SemesterResult that = (SemesterResult) o;
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
}
