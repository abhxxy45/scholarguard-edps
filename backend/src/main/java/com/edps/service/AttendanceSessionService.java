package com.edps.service;

import com.edps.dto.attendance.*;
import com.edps.entity.User;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface AttendanceSessionService {

    List<FacultyAuthorizedSubjectDTO> getAuthorizedSubjectsForFaculty(User faculty);

    List<AttendanceSessionDTO> getSessionsForClass(Long divisionId, Long subjectId, LocalDate date, String sessionSlot, User currentUser);

    List<AttendanceSessionDTO> recordSessionBatch(AttendanceSessionBatchRequestDTO request, User currentUser);

    StudentAttendanceSummaryDTO getStudentAttendanceSummary(Long studentId, User currentUser);

    List<AttendanceSessionDTO> searchSessionsForAdmin(Long divisionId, Long subjectId, LocalDate date, User currentUser);

    // Live Classroom & Radar/GPS Attendance Sessions
    ClassroomSessionDTO startLiveSession(ClassroomSessionCreateDTO request, User facultyUser);

    ClassroomSessionDTO getLiveSessionDetails(Long sessionId, User currentUser);

    ClassroomSessionDTO getActiveSessionForCurrentUser(User currentUser);

    Map<String, Object> verifyStudentLocation(Long sessionId, VerifyLocationRequestDTO request, User studentUser);

    Map<String, Object> markLiveAttendance(Long sessionId, String sessionCode, User studentUser);

    ClassroomSessionDTO endLiveSession(Long sessionId, User facultyUser);

    ClassroomSessionDTO pauseOrResumeLiveSession(Long sessionId, User facultyUser);

    LiveSessionStudentEntryDTO manualAttendanceOverride(Long sessionId, ManualAttendanceOverrideDTO request, User facultyUser);

    List<Map<String, Object>> getMyTeachingSubjectsWithStats(User facultyUser);

    Integer getNextLectureNumber(Long subjectId, Long divisionId, User facultyUser);

    ClassroomSessionDTO bulkMarkAttendance(Long sessionId, String status, User facultyUser);

    ClassroomSessionDTO saveAttendanceBatch(Long sessionId, List<Map<String, String>> studentUpdates, User facultyUser);

    List<ClassroomSessionDTO> getFacultySessionHistory(Long subjectId, Long divisionId, LocalDate date, String month, User facultyUser);
}
