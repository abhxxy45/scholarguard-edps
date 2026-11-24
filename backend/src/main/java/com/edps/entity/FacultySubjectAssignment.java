package com.edps.entity;

import javax.persistence.*;
import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.Objects;

/**
 * Entity representing subject-level course authorization for faculty.
 * Establishes Faculty + Program + Division + Semester + Course/Subject server-side access control.
 */
@Entity
@Table(name = "faculty_subject_assignments", uniqueConstraints = {
    @UniqueConstraint(name = "uq_faculty_division_subject", columnNames = {"faculty_id", "division_id", "subject_id"})
})
public class FacultySubjectAssignment implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "faculty_id", nullable = false)
    private User faculty;

    @Column(name = "faculty_id_number", nullable = false, length = 50)
    private String facultyIdNumber;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "department_id", nullable = false)
    private Department department;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "semester_id", nullable = false)
    private Semester semester;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "division_id", nullable = false)
    private Division division;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "subject_id", nullable = false)
    private Subject subject;

    @Column(name = "academic_year", length = 30)
    private String academicYear = "2026-2027";

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public FacultySubjectAssignment() {
    }

    public FacultySubjectAssignment(User faculty, String facultyIdNumber, Department department,
                                   Course course, Semester semester, Division division,
                                   Subject subject, String academicYear) {
        this.faculty = faculty;
        this.facultyIdNumber = facultyIdNumber;
        this.department = department;
        this.course = course;
        this.semester = semester;
        this.division = division;
        this.subject = subject;
        this.academicYear = academicYear != null ? academicYear : "2026-2027";
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getFaculty() {
        return faculty;
    }

    public void setFaculty(User faculty) {
        this.faculty = faculty;
    }

    public String getFacultyIdNumber() {
        return facultyIdNumber;
    }

    public void setFacultyIdNumber(String facultyIdNumber) {
        this.facultyIdNumber = facultyIdNumber;
    }

    public Department getDepartment() {
        return department;
    }

    public void setDepartment(Department department) {
        this.department = department;
    }

    public Course getCourse() {
        return course;
    }

    public void setCourse(Course course) {
        this.course = course;
    }

    public Semester getSemester() {
        return semester;
    }

    public void setSemester(Semester semester) {
        this.semester = semester;
    }

    public Division getDivision() {
        return division;
    }

    public void setDivision(Division division) {
        this.division = division;
    }

    public Subject getSubject() {
        return subject;
    }

    public void setSubject(Subject subject) {
        this.subject = subject;
    }

    public String getAcademicYear() {
        return academicYear;
    }

    public void setAcademicYear(String academicYear) {
        this.academicYear = academicYear;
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
        FacultySubjectAssignment that = (FacultySubjectAssignment) o;
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
}
