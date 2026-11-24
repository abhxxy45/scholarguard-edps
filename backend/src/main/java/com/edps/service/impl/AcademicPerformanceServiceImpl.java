package com.edps.service.impl;

import com.edps.dto.academic.*;
import com.edps.entity.*;
import com.edps.entity.enums.AssessmentType;
import com.edps.entity.enums.BacklogStatus;
import com.edps.entity.enums.ResultStatus;
import com.edps.entity.enums.SubmissionStatus;
import com.edps.exception.ResourceNotFoundException;
import com.edps.repository.*;
import com.edps.service.AcademicPerformanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class AcademicPerformanceServiceImpl implements AcademicPerformanceService {

    @Autowired
    private AttendanceRecordRepository attendanceRecordRepository;

    @Autowired
    private AcademicAssessmentRepository assessmentRepository;

    @Autowired
    private SemesterResultRepository semesterResultRepository;

    @Autowired
    private BacklogRecordRepository backlogRecordRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private SemesterRepository semesterRepository;

    // ==========================================
    // ATTENDANCE
    // ==========================================

    @Override
    public AttendanceRecordDTO recordAttendance(AttendanceRecordDTO dto) {
        Student student = findStudent(dto.getStudentId());
        Subject subject = findSubject(dto.getSubjectId());
        Semester semester = findSemester(dto.getSemesterId());

        if (dto.getAttendedLectures() > dto.getTotalLectures()) {
            throw new IllegalArgumentException("Attended lectures (" + dto.getAttendedLectures() +
                    ") cannot exceed total lectures (" + dto.getTotalLectures() + ")");
        }

        // Check for existing attendance record for the same student + subject + semester + month
        boolean exists = attendanceRecordRepository.existsByStudentIdAndSubjectIdAndSemesterIdAndRecordMonth(
                dto.getStudentId(), dto.getSubjectId(), dto.getSemesterId(), dto.getRecordMonth());
        if (exists) {
            throw new IllegalArgumentException("Attendance record already exists for this student, subject, semester, and month.");
        }

        BigDecimal percentage = BigDecimal.valueOf(dto.getAttendedLectures() * 100.0 / dto.getTotalLectures())
                .setScale(2, RoundingMode.HALF_UP);

        AttendanceRecord record = new AttendanceRecord(
                student, subject, semester,
                dto.getTotalLectures(), dto.getAttendedLectures(),
                percentage, dto.getRecordMonth()
        );

        AttendanceRecord saved = attendanceRecordRepository.save(record);
        return mapToAttendanceDTO(saved);
    }

    @Override
    public AttendanceRecordDTO updateAttendance(Long id, AttendanceRecordDTO dto) {
        AttendanceRecord record = attendanceRecordRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("AttendanceRecord", "id", id));

        if (dto.getAttendedLectures() != null && dto.getTotalLectures() != null) {
            if (dto.getAttendedLectures() > dto.getTotalLectures()) {
                throw new IllegalArgumentException("Attended lectures cannot exceed total lectures");
            }
            record.setTotalLectures(dto.getTotalLectures());
            record.setAttendedLectures(dto.getAttendedLectures());
            BigDecimal percentage = BigDecimal.valueOf(dto.getAttendedLectures() * 100.0 / dto.getTotalLectures())
                    .setScale(2, RoundingMode.HALF_UP);
            record.setAttendancePercentage(percentage);
        }

        if (dto.getRecordMonth() != null && !dto.getRecordMonth().trim().isEmpty()) {
            record.setRecordMonth(dto.getRecordMonth().trim());
        }

        AttendanceRecord updated = attendanceRecordRepository.save(record);
        return mapToAttendanceDTO(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttendanceRecordDTO> getAttendanceByStudent(Long studentId) {
        findStudent(studentId);
        return attendanceRecordRepository.findByStudentIdOrderByRecordedAtDesc(studentId).stream()
                .map(this::mapToAttendanceDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttendanceRecordDTO> getAttendanceByStudentAndSemester(Long studentId, Long semesterId) {
        findStudent(studentId);
        findSemester(semesterId);
        return attendanceRecordRepository.findByStudentIdAndSemesterId(studentId, semesterId).stream()
                .map(this::mapToAttendanceDTO)
                .collect(Collectors.toList());
    }

    // ==========================================
    // ASSESSMENTS
    // ==========================================

    @Override
    public AcademicAssessmentDTO recordAssessment(AcademicAssessmentDTO dto) {
        Student student = findStudent(dto.getStudentId());
        Subject subject = findSubject(dto.getSubjectId());
        Semester semester = findSemester(dto.getSemesterId());

        if (dto.getObtainedMarks().compareTo(dto.getMaxMarks()) > 0) {
            throw new IllegalArgumentException("Obtained marks (" + dto.getObtainedMarks() +
                    ") cannot exceed maximum marks (" + dto.getMaxMarks() + ")");
        }

        BigDecimal percentage = dto.getObtainedMarks().multiply(BigDecimal.valueOf(100))
                .divide(dto.getMaxMarks(), 2, RoundingMode.HALF_UP);
        boolean passed = percentage.compareTo(BigDecimal.valueOf(40.00)) >= 0;

        AcademicAssessment assessment = new AcademicAssessment(
                student, subject, semester,
                dto.getAssessmentType(), dto.getAssessmentName().trim(),
                dto.getMaxMarks(), dto.getObtainedMarks(), passed
        );

        if (dto.getSubmissionStatus() != null) {
            assessment.setSubmissionStatus(dto.getSubmissionStatus());
        }
        assessment.setSubmissionDate(dto.getSubmissionDate());
        assessment.setRemarks(dto.getRemarks());

        AcademicAssessment saved = assessmentRepository.save(assessment);
        return mapToAssessmentDTO(saved);
    }

    @Override
    public AcademicAssessmentDTO updateAssessment(Long id, AcademicAssessmentDTO dto) {
        AcademicAssessment assessment = assessmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("AcademicAssessment", "id", id));

        if (dto.getAssessmentName() != null && !dto.getAssessmentName().trim().isEmpty()) {
            assessment.setAssessmentName(dto.getAssessmentName().trim());
        }

        if (dto.getMaxMarks() != null && dto.getObtainedMarks() != null) {
            if (dto.getObtainedMarks().compareTo(dto.getMaxMarks()) > 0) {
                throw new IllegalArgumentException("Obtained marks cannot exceed maximum marks");
            }
            assessment.setMaxMarks(dto.getMaxMarks());
            assessment.setObtainedMarks(dto.getObtainedMarks());
            BigDecimal percentage = dto.getObtainedMarks().multiply(BigDecimal.valueOf(100))
                    .divide(dto.getMaxMarks(), 2, RoundingMode.HALF_UP);
            assessment.setIsPassed(percentage.compareTo(BigDecimal.valueOf(40.00)) >= 0);
        }

        if (dto.getSubmissionStatus() != null) {
            assessment.setSubmissionStatus(dto.getSubmissionStatus());
        }
        if (dto.getSubmissionDate() != null) {
            assessment.setSubmissionDate(dto.getSubmissionDate());
        }
        if (dto.getRemarks() != null) {
            assessment.setRemarks(dto.getRemarks());
        }

        AcademicAssessment updated = assessmentRepository.save(assessment);
        return mapToAssessmentDTO(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AcademicAssessmentDTO> getAssessmentsByStudent(Long studentId, AssessmentType type, Long semesterId) {
        findStudent(studentId);
        List<AcademicAssessment> assessments;

        if (type != null && semesterId != null) {
            assessments = assessmentRepository.findByStudentIdAndAssessmentTypeAndSemesterId(studentId, type, semesterId);
        } else if (type != null) {
            assessments = assessmentRepository.findByStudentIdAndAssessmentType(studentId, type);
        } else if (semesterId != null) {
            assessments = assessmentRepository.findByStudentIdAndSemesterId(studentId, semesterId);
        } else {
            assessments = assessmentRepository.findByStudentIdOrderByRecordedAtDesc(studentId);
        }

        return assessments.stream().map(this::mapToAssessmentDTO).collect(Collectors.toList());
    }

    // ==========================================
    // SEMESTER RESULTS
    // ==========================================

    @Override
    public SemesterResultDTO recordSemesterResult(SemesterResultDTO dto) {
        Student student = findStudent(dto.getStudentId());
        Semester semester = findSemester(dto.getSemesterId());

        SemesterResult result = new SemesterResult(
                student, semester, dto.getSgpa(), dto.getCgpa(),
                dto.getTotalCreditsEarned(), dto.getBacklogsCount(),
                dto.getResultStatus() != null ? dto.getResultStatus() : ResultStatus.PASS
        );
        result.setBacklogSubjects(dto.getBacklogSubjects());
        result.setDeclaredDate(dto.getDeclaredDate() != null ? dto.getDeclaredDate() : LocalDate.now());

        SemesterResult saved = semesterResultRepository.save(result);
        return mapToSemesterResultDTO(saved);
    }

    @Override
    public SemesterResultDTO updateSemesterResult(Long id, SemesterResultDTO dto) {
        SemesterResult result = semesterResultRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SemesterResult", "id", id));

        if (dto.getSgpa() != null) result.setSgpa(dto.getSgpa());
        if (dto.getCgpa() != null) result.setCgpa(dto.getCgpa());
        if (dto.getTotalCreditsEarned() != null) result.setTotalCreditsEarned(dto.getTotalCreditsEarned());
        if (dto.getBacklogsCount() != null) result.setBacklogsCount(dto.getBacklogsCount());
        if (dto.getBacklogSubjects() != null) result.setBacklogSubjects(dto.getBacklogSubjects());
        if (dto.getResultStatus() != null) result.setResultStatus(dto.getResultStatus());
        if (dto.getDeclaredDate() != null) result.setDeclaredDate(dto.getDeclaredDate());

        SemesterResult updated = semesterResultRepository.save(result);
        return mapToSemesterResultDTO(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SemesterResultDTO> getSemesterResultsByStudent(Long studentId) {
        findStudent(studentId);
        return semesterResultRepository.findByStudentIdOrderBySemesterIdDesc(studentId).stream()
                .map(this::mapToSemesterResultDTO)
                .collect(Collectors.toList());
    }

    // ==========================================
    // BACKLOG HISTORY
    // ==========================================

    @Override
    public BacklogRecordDTO recordBacklog(BacklogRecordDTO dto) {
        Student student = findStudent(dto.getStudentId());
        Subject subject = findSubject(dto.getSubjectId());
        Semester semester = findSemester(dto.getSemesterId());

        BacklogRecord record = new BacklogRecord(
                student, subject, semester,
                dto.getBacklogStatus() != null ? dto.getBacklogStatus() : BacklogStatus.PENDING,
                dto.getExamSession().trim(),
                dto.getAttemptsCount() != null ? dto.getAttemptsCount() : 1
        );
        record.setClearedDate(dto.getClearedDate());
        record.setRemarks(dto.getRemarks());

        BacklogRecord saved = backlogRecordRepository.save(record);
        return mapToBacklogDTO(saved);
    }

    @Override
    public BacklogRecordDTO updateBacklog(Long id, BacklogRecordDTO dto) {
        BacklogRecord record = backlogRecordRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("BacklogRecord", "id", id));

        if (dto.getBacklogStatus() != null) {
            record.setBacklogStatus(dto.getBacklogStatus());
            if (dto.getBacklogStatus() == BacklogStatus.CLEARED && record.getClearedDate() == null) {
                record.setClearedDate(LocalDate.now());
            }
        }
        if (dto.getAttemptsCount() != null) record.setAttemptsCount(dto.getAttemptsCount());
        if (dto.getExamSession() != null) record.setExamSession(dto.getExamSession().trim());
        if (dto.getClearedDate() != null) record.setClearedDate(dto.getClearedDate());
        if (dto.getRemarks() != null) record.setRemarks(dto.getRemarks());

        BacklogRecord updated = backlogRecordRepository.save(record);
        return mapToBacklogDTO(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BacklogRecordDTO> getBacklogsByStudent(Long studentId, BacklogStatus status) {
        findStudent(studentId);
        List<BacklogRecord> records;
        if (status != null) {
            records = backlogRecordRepository.findByStudentIdAndBacklogStatus(studentId, status);
        } else {
            records = backlogRecordRepository.findByStudentId(studentId);
        }
        return records.stream().map(this::mapToBacklogDTO).collect(Collectors.toList());
    }

    // ==========================================
    // SUBJECTS
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public List<SubjectDTO> getSubjectsBySemester(Long semesterId) {
        findSemester(semesterId);
        return subjectRepository.findBySemesterId(semesterId).stream()
                .map(this::mapToSubjectDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<SubjectDTO> getAllSubjects() {
        return subjectRepository.findAll().stream()
                .map(this::mapToSubjectDTO)
                .collect(Collectors.toList());
    }

    @Override
    public SubjectDTO createSubject(SubjectDTO dto) {
        Semester semester = findSemester(dto.getSemesterId());
        Subject subject = new Subject(
                semester, dto.getSubjectCode().trim().toUpperCase(),
                dto.getSubjectName().trim(), dto.getCredits(),
                dto.getCategory() != null ? dto.getCategory().trim() : "Major",
                dto.getElectiveGroup() != null ? dto.getElectiveGroup().trim() : null,
                dto.getIsPractical() != null ? dto.getIsPractical() : false
        );
        Subject saved = subjectRepository.save(subject);
        return mapToSubjectDTO(saved);
    }

    // ==========================================
    // COMPREHENSIVE PROGRESS
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public AcademicProgressDTO getAcademicProgress(Long studentId) {
        Student student = findStudent(studentId);
        AcademicProgressDTO progress = new AcademicProgressDTO();

        progress.setStudentId(student.getId());
        progress.setEnrollmentNumber(student.getEnrollmentNumber());
        progress.setRollNumber(student.getRollNumber());
        progress.setStudentName(student.getFirstName() + " " + student.getLastName());
        progress.setDepartmentName(student.getDepartment() != null ? student.getDepartment().getName() : null);
        progress.setCourseName(student.getCourse() != null ? student.getCourse().getCourseName() : null);
        progress.setSemesterNumber(student.getCurrentSemester() != null ? student.getCurrentSemester().getSemesterNumber() : null);
        progress.setDivisionName(student.getDivision() != null ? student.getDivision().getDivisionName() : null);
        progress.setFeeStatus(student.getFeeStatus());
        progress.setFeePendingAmount(student.getFeePendingAmount());

        // Attendance aggregation
        BigDecimal avgAttendance = attendanceRecordRepository.findAverageAttendanceByStudentId(studentId);
        if (avgAttendance != null) {
            avgAttendance = avgAttendance.setScale(2, RoundingMode.HALF_UP);
            progress.setOverallAttendancePercentage(avgAttendance);
            if (avgAttendance.compareTo(BigDecimal.valueOf(75.00)) >= 0) {
                progress.setAttendanceStatus("GOOD");
            } else if (avgAttendance.compareTo(BigDecimal.valueOf(60.00)) >= 0) {
                progress.setAttendanceStatus("WARNING");
            } else {
                progress.setAttendanceStatus("CRITICAL");
            }
        } else {
            progress.setOverallAttendancePercentage(BigDecimal.ZERO);
            progress.setAttendanceStatus("NO_DATA");
        }

        // Assessments aggregation
        List<AcademicAssessment> allAssessments = assessmentRepository.findByStudentId(studentId);
        progress.setTotalAssessmentsRecorded(allAssessments.size());

        List<AcademicAssessment> internals = allAssessments.stream()
                .filter(a -> a.getAssessmentType() == AssessmentType.INTERNAL_EXAM)
                .collect(Collectors.toList());
        progress.setAverageInternalMarks(computeAveragePercentage(internals));

        List<AcademicAssessment> unitTests = allAssessments.stream()
                .filter(a -> a.getAssessmentType() == AssessmentType.UNIT_TEST)
                .collect(Collectors.toList());
        progress.setAverageUnitTestMarks(computeAveragePercentage(unitTests));

        List<AcademicAssessment> practicals = allAssessments.stream()
                .filter(a -> a.getAssessmentType() == AssessmentType.PRACTICAL)
                .collect(Collectors.toList());
        progress.setAveragePracticalMarks(computeAveragePercentage(practicals));

        List<AcademicAssessment> assignments = allAssessments.stream()
                .filter(a -> a.getAssessmentType() == AssessmentType.ASSIGNMENT)
                .collect(Collectors.toList());
        progress.setTotalAssignmentsRecorded(assignments.size());
        if (!assignments.isEmpty()) {
            long submittedCount = assignments.stream()
                    .filter(a -> a.getSubmissionStatus() == SubmissionStatus.SUBMITTED || a.getSubmissionStatus() == SubmissionStatus.LATE)
                    .count();
            BigDecimal completionRate = BigDecimal.valueOf(submittedCount * 100.0 / assignments.size())
                    .setScale(2, RoundingMode.HALF_UP);
            progress.setAssignmentCompletionRate(completionRate);
        } else {
            progress.setAssignmentCompletionRate(BigDecimal.ZERO);
        }

        // Backlogs
        long activeBacklogs = backlogRecordRepository.countByStudentIdAndBacklogStatus(studentId, BacklogStatus.PENDING);
        long clearedBacklogs = backlogRecordRepository.countByStudentIdAndBacklogStatus(studentId, BacklogStatus.CLEARED);
        progress.setActiveBacklogsCount((int) activeBacklogs);
        progress.setClearedBacklogsCount((int) clearedBacklogs);

        // Semester performance
        List<SemesterResult> semesterResults = semesterResultRepository.findByStudentIdOrderBySemesterIdDesc(studentId);
        if (!semesterResults.isEmpty()) {
            SemesterResult latest = semesterResults.get(0);
            progress.setLatestSgpa(latest.getSgpa());
            progress.setCurrentCgpa(latest.getCgpa());
            progress.setTotalCreditsEarned(latest.getTotalCreditsEarned());
            progress.setLatestResultStatus(latest.getResultStatus());
        } else {
            progress.setLatestSgpa(BigDecimal.ZERO);
            progress.setCurrentCgpa(BigDecimal.ZERO);
            progress.setTotalCreditsEarned(0);
            progress.setLatestResultStatus(ResultStatus.PASS);
        }

        return progress;
    }

    // ==========================================
    // HELPER MAPPERS & UTILITIES
    // ==========================================

    private BigDecimal computeAveragePercentage(List<AcademicAssessment> list) {
        if (list == null || list.isEmpty()) return BigDecimal.ZERO;
        BigDecimal sumPercentages = BigDecimal.ZERO;
        for (AcademicAssessment a : list) {
            BigDecimal pct = a.getObtainedMarks().multiply(BigDecimal.valueOf(100))
                    .divide(a.getMaxMarks(), 2, RoundingMode.HALF_UP);
            sumPercentages = sumPercentages.add(pct);
        }
        return sumPercentages.divide(BigDecimal.valueOf(list.size()), 2, RoundingMode.HALF_UP);
    }

    private Student findStudent(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", id));
    }

    private Subject findSubject(Long id) {
        return subjectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subject", "id", id));
    }

    private Semester findSemester(Long id) {
        return semesterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Semester", "id", id));
    }

    private AttendanceRecordDTO mapToAttendanceDTO(AttendanceRecord r) {
        AttendanceRecordDTO dto = new AttendanceRecordDTO();
        dto.setId(r.getId());
        dto.setStudentId(r.getStudent().getId());
        dto.setStudentEnrollmentNumber(r.getStudent().getEnrollmentNumber());
        dto.setStudentName(r.getStudent().getFirstName() + " " + r.getStudent().getLastName());
        dto.setSubjectId(r.getSubject().getId());
        dto.setSubjectCode(r.getSubject().getSubjectCode());
        dto.setSubjectName(r.getSubject().getSubjectName());
        dto.setSemesterId(r.getSemester().getId());
        dto.setSemesterNumber(r.getSemester().getSemesterNumber());
        dto.setTotalLectures(r.getTotalLectures());
        dto.setAttendedLectures(r.getAttendedLectures());
        dto.setAttendancePercentage(r.getAttendancePercentage());
        dto.setRecordMonth(r.getRecordMonth());
        dto.setRecordedAt(r.getRecordedAt());
        return dto;
    }

    private AcademicAssessmentDTO mapToAssessmentDTO(AcademicAssessment a) {
        AcademicAssessmentDTO dto = new AcademicAssessmentDTO();
        dto.setId(a.getId());
        dto.setStudentId(a.getStudent().getId());
        dto.setStudentEnrollmentNumber(a.getStudent().getEnrollmentNumber());
        dto.setStudentName(a.getStudent().getFirstName() + " " + a.getStudent().getLastName());
        dto.setSubjectId(a.getSubject().getId());
        dto.setSubjectCode(a.getSubject().getSubjectCode());
        dto.setSubjectName(a.getSubject().getSubjectName());
        dto.setSemesterId(a.getSemester().getId());
        dto.setSemesterNumber(a.getSemester().getSemesterNumber());
        dto.setAssessmentType(a.getAssessmentType());
        dto.setAssessmentName(a.getAssessmentName());
        dto.setMaxMarks(a.getMaxMarks());
        dto.setObtainedMarks(a.getObtainedMarks());
        if (a.getMaxMarks().compareTo(BigDecimal.ZERO) > 0) {
            dto.setPercentage(a.getObtainedMarks().multiply(BigDecimal.valueOf(100))
                    .divide(a.getMaxMarks(), 2, RoundingMode.HALF_UP));
        }
        dto.setIsPassed(a.getIsPassed());
        dto.setSubmissionStatus(a.getSubmissionStatus());
        dto.setSubmissionDate(a.getSubmissionDate());
        dto.setRemarks(a.getRemarks());
        dto.setRecordedAt(a.getRecordedAt());
        return dto;
    }

    private SemesterResultDTO mapToSemesterResultDTO(SemesterResult r) {
        SemesterResultDTO dto = new SemesterResultDTO();
        dto.setId(r.getId());
        dto.setStudentId(r.getStudent().getId());
        dto.setStudentEnrollmentNumber(r.getStudent().getEnrollmentNumber());
        dto.setStudentName(r.getStudent().getFirstName() + " " + r.getStudent().getLastName());
        dto.setSemesterId(r.getSemester().getId());
        dto.setSemesterNumber(r.getSemester().getSemesterNumber());
        dto.setSgpa(r.getSgpa());
        dto.setCgpa(r.getCgpa());
        dto.setTotalCreditsEarned(r.getTotalCreditsEarned());
        dto.setBacklogsCount(r.getBacklogsCount());
        dto.setBacklogSubjects(r.getBacklogSubjects());
        dto.setResultStatus(r.getResultStatus());
        dto.setDeclaredDate(r.getDeclaredDate());
        dto.setCreatedAt(r.getCreatedAt());
        return dto;
    }

    private BacklogRecordDTO mapToBacklogDTO(BacklogRecord b) {
        BacklogRecordDTO dto = new BacklogRecordDTO();
        dto.setId(b.getId());
        dto.setStudentId(b.getStudent().getId());
        dto.setStudentEnrollmentNumber(b.getStudent().getEnrollmentNumber());
        dto.setStudentName(b.getStudent().getFirstName() + " " + b.getStudent().getLastName());
        dto.setSubjectId(b.getSubject().getId());
        dto.setSubjectCode(b.getSubject().getSubjectCode());
        dto.setSubjectName(b.getSubject().getSubjectName());
        dto.setSemesterId(b.getSemester().getId());
        dto.setSemesterNumber(b.getSemester().getSemesterNumber());
        dto.setBacklogStatus(b.getBacklogStatus());
        dto.setExamSession(b.getExamSession());
        dto.setAttemptsCount(b.getAttemptsCount());
        dto.setClearedDate(b.getClearedDate());
        dto.setRemarks(b.getRemarks());
        dto.setCreatedAt(b.getCreatedAt());
        dto.setUpdatedAt(b.getUpdatedAt());
        return dto;
    }

    private SubjectDTO mapToSubjectDTO(Subject s) {
        String courseName = (s.getSemester() != null && s.getSemester().getCourse() != null)
                ? s.getSemester().getCourse().getCourseName() : null;
        String courseCode = (s.getSemester() != null && s.getSemester().getCourse() != null)
                ? s.getSemester().getCourse().getCourseCode() : null;
        String departmentName = (s.getSemester() != null && s.getSemester().getCourse() != null
                && s.getSemester().getCourse().getDepartment() != null)
                ? s.getSemester().getCourse().getDepartment().getName() : null;

        return new SubjectDTO(
                s.getId(),
                s.getSemester() != null ? s.getSemester().getId() : null,
                s.getSemester() != null ? s.getSemester().getSemesterNumber() : null,
                courseName,
                courseCode,
                departmentName,
                s.getSubjectCode(),
                s.getSubjectName(),
                s.getCredits(),
                s.getCategory() != null ? s.getCategory() : "Major",
                s.getElectiveGroup(),
                s.getIsPractical()
        );
    }
}
