package com.edps.service;

import com.edps.dto.academic.*;
import com.edps.entity.enums.AssessmentType;
import com.edps.entity.enums.BacklogStatus;

import java.util.List;

public interface AcademicPerformanceService {

    // Attendance
    AttendanceRecordDTO recordAttendance(AttendanceRecordDTO dto);
    AttendanceRecordDTO updateAttendance(Long id, AttendanceRecordDTO dto);
    List<AttendanceRecordDTO> getAttendanceByStudent(Long studentId);
    List<AttendanceRecordDTO> getAttendanceByStudentAndSemester(Long studentId, Long semesterId);

    // Assessments (Unit Test, Internal Exam, Practical, Assignment)
    AcademicAssessmentDTO recordAssessment(AcademicAssessmentDTO dto);
    AcademicAssessmentDTO updateAssessment(Long id, AcademicAssessmentDTO dto);
    List<AcademicAssessmentDTO> getAssessmentsByStudent(Long studentId, AssessmentType type, Long semesterId);

    // Semester Performance
    SemesterResultDTO recordSemesterResult(SemesterResultDTO dto);
    SemesterResultDTO updateSemesterResult(Long id, SemesterResultDTO dto);
    List<SemesterResultDTO> getSemesterResultsByStudent(Long studentId);

    // Backlog History
    BacklogRecordDTO recordBacklog(BacklogRecordDTO dto);
    BacklogRecordDTO updateBacklog(Long id, BacklogRecordDTO dto);
    List<BacklogRecordDTO> getBacklogsByStudent(Long studentId, BacklogStatus status);

    // Subjects
    List<SubjectDTO> getSubjectsBySemester(Long semesterId);
    List<SubjectDTO> getAllSubjects();
    SubjectDTO createSubject(SubjectDTO dto);

    // Comprehensive Academic Progress
    AcademicProgressDTO getAcademicProgress(Long studentId);
}
