package com.edps.controller;

import com.edps.dto.academic.*;
import com.edps.entity.Student;
import com.edps.entity.User;
import com.edps.entity.enums.AssessmentType;
import com.edps.entity.enums.BacklogStatus;
import com.edps.exception.ResourceNotFoundException;
import com.edps.exception.UnauthorizedAccessException;
import com.edps.entity.Semester;
import com.edps.entity.Subject;
import com.edps.repository.StudentRepository;
import com.edps.repository.SubjectRepository;
import com.edps.repository.UserRepository;
import com.edps.service.AcademicPerformanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/academic")
public class AcademicPerformanceController {

    @Autowired
    private AcademicPerformanceService academicPerformanceService;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @Autowired
    private com.edps.repository.FacultyAssignmentRepository facultyAssignmentRepository;

    // ==========================================
    // ATTENDANCE
    // ==========================================

    @PostMapping("/attendance")
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<AttendanceRecordDTO> recordAttendance(@Valid @RequestBody AttendanceRecordDTO dto, Authentication authentication) {
        verifyStudentAccess(dto.getStudentId(), authentication, dto.getSubjectId());
        AttendanceRecordDTO created = academicPerformanceService.recordAttendance(dto);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/attendance/{id}")
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<AttendanceRecordDTO> updateAttendance(@PathVariable Long id, @RequestBody AttendanceRecordDTO dto, Authentication authentication) {
        if (dto.getStudentId() != null) {
            verifyStudentAccess(dto.getStudentId(), authentication, dto.getSubjectId());
        }
        AttendanceRecordDTO updated = academicPerformanceService.updateAttendance(id, dto);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/attendance/student/{studentId}")
    public ResponseEntity<List<AttendanceRecordDTO>> getAttendanceByStudent(
            @PathVariable Long studentId,
            @RequestParam(required = false) Long semesterId,
            Authentication authentication) {
        verifyStudentAccess(studentId, authentication);
        if (semesterId != null) {
            return ResponseEntity.ok(academicPerformanceService.getAttendanceByStudentAndSemester(studentId, semesterId));
        }
        return ResponseEntity.ok(academicPerformanceService.getAttendanceByStudent(studentId));
    }

    // ==========================================
    // ASSESSMENTS (Unit Tests, Internal Exams, Practicals, Assignments)
    // ==========================================

    @PostMapping("/assessments")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<AcademicAssessmentDTO> recordAssessment(@Valid @RequestBody AcademicAssessmentDTO dto, Authentication authentication) {
        verifyStudentAccess(dto.getStudentId(), authentication);
        AcademicAssessmentDTO created = academicPerformanceService.recordAssessment(dto);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/assessments/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<AcademicAssessmentDTO> updateAssessment(@PathVariable Long id, @RequestBody AcademicAssessmentDTO dto, Authentication authentication) {
        if (dto.getStudentId() != null) {
            verifyStudentAccess(dto.getStudentId(), authentication);
        }
        AcademicAssessmentDTO updated = academicPerformanceService.updateAssessment(id, dto);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/assessments/student/{studentId}")
    public ResponseEntity<List<AcademicAssessmentDTO>> getAssessmentsByStudent(
            @PathVariable Long studentId,
            @RequestParam(required = false) AssessmentType type,
            @RequestParam(required = false) Long semesterId,
            Authentication authentication) {
        verifyStudentAccess(studentId, authentication);
        return ResponseEntity.ok(academicPerformanceService.getAssessmentsByStudent(studentId, type, semesterId));
    }

    // ==========================================
    // SEMESTER RESULTS
    // ==========================================

    @PostMapping("/semester-results")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<SemesterResultDTO> recordSemesterResult(@Valid @RequestBody SemesterResultDTO dto, Authentication authentication) {
        verifyStudentAccess(dto.getStudentId(), authentication);
        SemesterResultDTO created = academicPerformanceService.recordSemesterResult(dto);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/semester-results/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<SemesterResultDTO> updateSemesterResult(@PathVariable Long id, @RequestBody SemesterResultDTO dto, Authentication authentication) {
        if (dto.getStudentId() != null) {
            verifyStudentAccess(dto.getStudentId(), authentication);
        }
        SemesterResultDTO updated = academicPerformanceService.updateSemesterResult(id, dto);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/semester-results/student/{studentId}")
    public ResponseEntity<List<SemesterResultDTO>> getSemesterResultsByStudent(
            @PathVariable Long studentId,
            Authentication authentication) {
        verifyStudentAccess(studentId, authentication);
        return ResponseEntity.ok(academicPerformanceService.getSemesterResultsByStudent(studentId));
    }

    // ==========================================
    // BACKLOG HISTORY
    // ==========================================

    @PostMapping("/backlogs")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<BacklogRecordDTO> recordBacklog(@Valid @RequestBody BacklogRecordDTO dto, Authentication authentication) {
        verifyStudentAccess(dto.getStudentId(), authentication);
        BacklogRecordDTO created = academicPerformanceService.recordBacklog(dto);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/backlogs/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<BacklogRecordDTO> updateBacklog(@PathVariable Long id, @RequestBody BacklogRecordDTO dto, Authentication authentication) {
        if (dto.getStudentId() != null) {
            verifyStudentAccess(dto.getStudentId(), authentication);
        }
        BacklogRecordDTO updated = academicPerformanceService.updateBacklog(id, dto);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/backlogs/student/{studentId}")
    public ResponseEntity<List<BacklogRecordDTO>> getBacklogsByStudent(
            @PathVariable Long studentId,
            @RequestParam(required = false) BacklogStatus status,
            Authentication authentication) {
        verifyStudentAccess(studentId, authentication);
        return ResponseEntity.ok(academicPerformanceService.getBacklogsByStudent(studentId, status));
    }

    // ==========================================
    // SUBJECTS
    // ==========================================

    @GetMapping("/subjects")
    public ResponseEntity<List<SubjectDTO>> getAllSubjects() {
        return ResponseEntity.ok(academicPerformanceService.getAllSubjects());
    }

    @GetMapping("/subjects/semester/{semesterId}")
    public ResponseEntity<List<SubjectDTO>> getSubjectsBySemester(@PathVariable Long semesterId) {
        return ResponseEntity.ok(academicPerformanceService.getSubjectsBySemester(semesterId));
    }

    @PostMapping("/subjects")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<SubjectDTO> createSubject(@Valid @RequestBody SubjectDTO dto) {
        SubjectDTO created = academicPerformanceService.createSubject(dto);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    // ==========================================
    // ACADEMIC PROGRESS SUMMARY
    // ==========================================

    @GetMapping("/progress/student/{studentId}")
    public ResponseEntity<AcademicProgressDTO> getAcademicProgress(
            @PathVariable Long studentId,
            Authentication authentication) {
        verifyStudentAccess(studentId, authentication);
        return ResponseEntity.ok(academicPerformanceService.getAcademicProgress(studentId));
    }

    @GetMapping("/progress/me")
    public ResponseEntity<AcademicProgressDTO> getMyAcademicProgress(Authentication authentication) {
        Student student = resolveCurrentStudent(authentication);
        return ResponseEntity.ok(academicPerformanceService.getAcademicProgress(student.getId()));
    }

    // ==========================================
    // ROLE & OWNERSHIP VERIFICATION
    // ==========================================

    private void verifyStudentAccess(Long studentId, Authentication authentication) {
        verifyStudentAccess(studentId, authentication, null);
    }

    private void verifyStudentAccess(Long studentId, Authentication authentication, Long subjectId) {
        if (authentication == null) {
            throw new UnauthorizedAccessException("Unauthenticated request");
        }
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (isAdmin) {
            return;
        }

        boolean isFaculty = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_FACULTY"));
        if (isFaculty) {
            User facultyUser = userRepository.findByUsername(authentication.getName()).orElse(null);
            if (facultyUser == null) {
                throw new UnauthorizedAccessException("Faculty user record not found.");
            }
            List<com.edps.entity.FacultyAssignment> assignments = facultyAssignmentRepository.findByFacultyId(facultyUser.getId());
            if (assignments.isEmpty()) {
                throw new UnauthorizedAccessException("Faculty access violation: No assigned classes found for your faculty account.");
            }
            Student student = studentRepository.findByIdWithUser(studentId)
                    .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));

            // Check 1: Student must be in an assigned division for this faculty
            List<Long> allowedDivisionIds = assignments.stream()
                    .map(a -> a.getDivision().getId())
                    .collect(java.util.stream.Collectors.toList());
            if (student.getDivision() == null || !allowedDivisionIds.contains(student.getDivision().getId())) {
                throw new UnauthorizedAccessException("Faculty access violation: You are strictly restricted to students in your assigned classes.");
            }

            // Check 2: If subjectId is provided, faculty must be assigned to teach this course for this semester
            if (subjectId != null) {
                Subject subject = subjectRepository.findById(subjectId)
                        .orElseThrow(() -> new ResourceNotFoundException("Subject", "id", subjectId));
                Semester studentSemester = student.getCurrentSemester();
                boolean courseMatch = assignments.stream()
                        .anyMatch(a -> a.getCourse() != null && a.getCourse().getId().equals(student.getCourse().getId())
                                && a.getSemester() != null && a.getSemester().getId().equals(studentSemester.getId()));
                if (!courseMatch) {
                    throw new UnauthorizedAccessException("Faculty access violation: You are not assigned to teach this course for this semester.");
                }
            }
            return;
        }

        // Check if student is accessing their own record
        Student currentStudent = resolveCurrentStudent(authentication);
        if (!currentStudent.getId().equals(studentId)) {
            throw new UnauthorizedAccessException("Strictly prohibited from accessing another student's academic records");
        }
    }

    private Student resolveCurrentStudent(Authentication authentication) {
        if (authentication == null) {
            throw new UnauthorizedAccessException("Unauthenticated request");
        }
        String username = authentication.getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));

        return studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not linked to user account: " + username));
    }
}
