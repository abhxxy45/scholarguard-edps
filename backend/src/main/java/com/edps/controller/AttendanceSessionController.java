package com.edps.controller;

import com.edps.dto.attendance.*;
import com.edps.entity.Student;
import com.edps.entity.User;
import com.edps.entity.enums.AttendanceStatus;
import com.edps.exception.ResourceNotFoundException;
import com.edps.exception.UnauthorizedAccessException;
import com.edps.repository.StudentRepository;
import com.edps.repository.UserRepository;
import com.edps.service.AttendanceSessionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceSessionController {

    @Autowired
    private AttendanceSessionService attendanceSessionService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StudentRepository studentRepository;

    @GetMapping("/faculty/authorized-subjects")
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<List<FacultyAuthorizedSubjectDTO>> getAuthorizedSubjects(Authentication authentication) {
        User faculty = getCurrentUser(authentication);
        return ResponseEntity.ok(attendanceSessionService.getAuthorizedSubjectsForFaculty(faculty));
    }

    @GetMapping("/faculty/my-subjects")
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<List<Map<String, Object>>> getMyTeachingSubjects(Authentication authentication) {
        User faculty = getCurrentUser(authentication);
        return ResponseEntity.ok(attendanceSessionService.getMyTeachingSubjectsWithStats(faculty));
    }

    // ========================================================
    // LIVE CLASSROOM & RADAR ATTENDANCE SESSION CONTROLLERS
    // ========================================================

    @PostMapping({"/sessions/live", "/live-session/start"})
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<ClassroomSessionDTO> startLiveSession(
            @Valid @RequestBody ClassroomSessionCreateDTO request,
            Authentication authentication) {
        User faculty = getCurrentUser(authentication);
        ClassroomSessionDTO session = attendanceSessionService.startLiveSession(request, faculty);
        return new ResponseEntity<>(session, HttpStatus.CREATED);
    }

    @GetMapping({"/sessions/live/{sessionId}", "/live-session/{sessionId}"})
    public ResponseEntity<ClassroomSessionDTO> getLiveSessionDetails(
            @PathVariable Long sessionId,
            Authentication authentication) {
        User currentUser = getCurrentUser(authentication);
        return ResponseEntity.ok(attendanceSessionService.getLiveSessionDetails(sessionId, currentUser));
    }

    @GetMapping({"/sessions/active", "/live-session/active"})
    public ResponseEntity<ClassroomSessionDTO> getActiveSession(Authentication authentication) {
        User currentUser = getCurrentUser(authentication);
        ClassroomSessionDTO active = attendanceSessionService.getActiveSessionForCurrentUser(currentUser);
        return ResponseEntity.ok(active);
    }

    @PostMapping({"/sessions/live/{sessionId}/verify-location", "/live-session/{sessionId}/verify-location"})
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Map<String, Object>> verifyLocation(
            @PathVariable Long sessionId,
            @Valid @RequestBody VerifyLocationRequestDTO request,
            Authentication authentication) {
        User studentUser = getCurrentUser(authentication);
        Map<String, Object> result = attendanceSessionService.verifyStudentLocation(sessionId, request, studentUser);
        return ResponseEntity.ok(result);
    }

    @PostMapping({"/sessions/live/{sessionId}/mark-live", "/live-session/{sessionId}/mark-live"})
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Map<String, Object>> markLiveAttendance(
            @PathVariable Long sessionId,
            @RequestParam(required = false) String sessionCode,
            Authentication authentication) {
        User studentUser = getCurrentUser(authentication);
        Map<String, Object> result = attendanceSessionService.markLiveAttendance(sessionId, sessionCode, studentUser);
        return ResponseEntity.ok(result);
    }

    @PostMapping({"/sessions/live/{sessionId}/end", "/live-session/{sessionId}/end"})
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<ClassroomSessionDTO> endLiveSession(
            @PathVariable Long sessionId,
            Authentication authentication) {
        User faculty = getCurrentUser(authentication);
        return ResponseEntity.ok(attendanceSessionService.endLiveSession(sessionId, faculty));
    }

    @PostMapping({"/sessions/live/{sessionId}/pause", "/live-session/{sessionId}/pause"})
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<ClassroomSessionDTO> pauseLiveSession(
            @PathVariable Long sessionId,
            Authentication authentication) {
        User faculty = getCurrentUser(authentication);
        return ResponseEntity.ok(attendanceSessionService.pauseOrResumeLiveSession(sessionId, faculty));
    }

    @PostMapping({"/sessions/live/{sessionId}/manual-override", "/live-session/{sessionId}/manual-override"})
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<LiveSessionStudentEntryDTO> manualAttendanceOverride(
            @PathVariable Long sessionId,
            @Valid @RequestBody ManualAttendanceOverrideDTO request,
            Authentication authentication) {
        User faculty = getCurrentUser(authentication);
        return ResponseEntity.ok(attendanceSessionService.manualAttendanceOverride(sessionId, request, faculty));
    }

    @PostMapping({"/sessions/live/{sessionId}/mark-student", "/live-session/{sessionId}/mark-student", "/sessions/mark-student", "/mark-student"})
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<LiveSessionStudentEntryDTO> markStudentAttendance(
            @PathVariable(required = false) Long sessionId,
            @RequestBody Map<String, Object> body,
            Authentication authentication) {
        User faculty = getCurrentUser(authentication);
        Long targetSessionId = sessionId;
        if (targetSessionId == null && body.containsKey("attendanceSessionId") && body.get("attendanceSessionId") != null) {
            targetSessionId = Long.parseLong(String.valueOf(body.get("attendanceSessionId")));
        } else if (targetSessionId == null && body.containsKey("sessionId") && body.get("sessionId") != null) {
            targetSessionId = Long.parseLong(String.valueOf(body.get("sessionId")));
        }
        if (targetSessionId == null) {
            throw new IllegalArgumentException("Session ID is required.");
        }
        Long studentId = Long.parseLong(String.valueOf(body.get("studentId")));
        String statusStr = String.valueOf(body.get("status"));
        String reason = body.containsKey("reason") && body.get("reason") != null
                ? String.valueOf(body.get("reason")) : "Faculty attendance update";

        AttendanceStatus status;
        try {
            status = AttendanceStatus.valueOf(statusStr.toUpperCase());
        } catch (Exception e) {
            status = AttendanceStatus.PRESENT;
        }

        ManualAttendanceOverrideDTO dto = new ManualAttendanceOverrideDTO();
        dto.setStudentId(studentId);
        dto.setStatus(status);
        dto.setReason(reason);

        return ResponseEntity.ok(attendanceSessionService.manualAttendanceOverride(targetSessionId, dto, faculty));
    }

    @GetMapping("/faculty/next-lecture-number")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public ResponseEntity<Map<String, Object>> getNextLectureNumber(
            @RequestParam Long subjectId,
            @RequestParam Long divisionId,
            Authentication authentication) {
        User user = getCurrentUser(authentication);
        Integer nextNum = attendanceSessionService.getNextLectureNumber(subjectId, divisionId, user);
        Map<String, Object> resp = new HashMap<>();
        resp.put("subjectId", subjectId);
        resp.put("divisionId", divisionId);
        resp.put("nextLectureNumber", nextNum);
        return ResponseEntity.ok(resp);
    }

    @PostMapping({"/sessions/live/{sessionId}/bulk-mark", "/live-session/{sessionId}/bulk-mark"})
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<ClassroomSessionDTO> bulkMarkAttendance(
            @PathVariable Long sessionId,
            @RequestBody(required = false) Map<String, String> body,
            Authentication authentication) {
        User faculty = getCurrentUser(authentication);
        String status = (body != null && body.containsKey("status")) ? body.get("status") : "PRESENT";
        return ResponseEntity.ok(attendanceSessionService.bulkMarkAttendance(sessionId, status, faculty));
    }

    @PostMapping({"/sessions/live/{sessionId}/save", "/live-session/{sessionId}/save"})
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<ClassroomSessionDTO> saveAttendanceBatch(
            @PathVariable Long sessionId,
            @RequestBody List<Map<String, String>> studentUpdates,
            Authentication authentication) {
        User faculty = getCurrentUser(authentication);
        return ResponseEntity.ok(attendanceSessionService.saveAttendanceBatch(sessionId, studentUpdates, faculty));
    }

    @GetMapping({"/faculty/history", "/faculty/sessions-history"})
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public ResponseEntity<List<ClassroomSessionDTO>> getFacultySessionHistory(
            @RequestParam(required = false) Long subjectId,
            @RequestParam(required = false) Long divisionId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) String month,
            Authentication authentication) {
        User user = getCurrentUser(authentication);
        return ResponseEntity.ok(attendanceSessionService.getFacultySessionHistory(subjectId, divisionId, date, month, user));
    }

    // ========================================================
    // CLASSROOM SESSIONS QUERY & BATCH LEGACY ENDPOINTS
    // ========================================================

    @GetMapping({"/sessions", "/session"})
    public ResponseEntity<List<AttendanceSessionDTO>> getSessions(
            @RequestParam Long divisionId,
            @RequestParam Long subjectId,
            @RequestParam(value = "date", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(value = "attendanceDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate attendanceDate,
            @RequestParam(required = false, defaultValue = "Session 1") String sessionSlot,
            Authentication authentication) {
        User user = getCurrentUser(authentication);
        LocalDate targetDate = date != null ? date : (attendanceDate != null ? attendanceDate : LocalDate.now());
        return ResponseEntity.ok(attendanceSessionService.getSessionsForClass(divisionId, subjectId, targetDate, sessionSlot, user));
    }

    @GetMapping({"/sessions/check", "/session/check"})
    public ResponseEntity<java.util.Map<String, Object>> checkSessionExists(
            @RequestParam Long divisionId,
            @RequestParam Long subjectId,
            @RequestParam(value = "date", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(value = "attendanceDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate attendanceDate,
            @RequestParam(required = false, defaultValue = "Session 1") String sessionSlot,
            Authentication authentication) {
        User user = getCurrentUser(authentication);
        LocalDate targetDate = date != null ? date : (attendanceDate != null ? attendanceDate : LocalDate.now());
        List<AttendanceSessionDTO> existing = attendanceSessionService.getSessionsForClass(divisionId, subjectId, targetDate, sessionSlot, user);
        java.util.Map<String, Object> resp = new java.util.HashMap<>();
        resp.put("exists", !existing.isEmpty());
        resp.put("recordedCount", existing.size());
        resp.put("records", existing);
        return ResponseEntity.ok(resp);
    }

    @PostMapping({"/sessions/batch", "/session/batch"})
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<List<AttendanceSessionDTO>> recordSessionBatch(
            @Valid @RequestBody AttendanceSessionBatchRequestDTO request,
            Authentication authentication) {
        User user = getCurrentUser(authentication);
        List<AttendanceSessionDTO> saved = attendanceSessionService.recordSessionBatch(request, user);
        return new ResponseEntity<>(saved, HttpStatus.CREATED);
    }

    @GetMapping({"/student/{studentId}", "/student/{studentId}/summary"})
    public ResponseEntity<StudentAttendanceSummaryDTO> getStudentAttendanceSummary(
            @PathVariable Long studentId,
            Authentication authentication) {
        User user = getCurrentUser(authentication);
        return ResponseEntity.ok(attendanceSessionService.getStudentAttendanceSummary(studentId, user));
    }

    @GetMapping({"/student/{studentId}/sessions", "/student/{studentId}/sessions-history"})
    public ResponseEntity<List<AttendanceSessionDTO>> getStudentSessions(
            @PathVariable Long studentId,
            Authentication authentication) {
        User user = getCurrentUser(authentication);
        StudentAttendanceSummaryDTO summary = attendanceSessionService.getStudentAttendanceSummary(studentId, user);
        return ResponseEntity.ok(summary.getRecentSessions());
    }

    @GetMapping({"/my-attendance", "/student/my-summary"})
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<StudentAttendanceSummaryDTO> getMyAttendance(Authentication authentication) {
        User user = getCurrentUser(authentication);
        Student student = studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found for user: " + user.getUsername()));
        return ResponseEntity.ok(attendanceSessionService.getStudentAttendanceSummary(student.getId(), user));
    }

    @GetMapping("/student/my-sessions")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<AttendanceSessionDTO>> getMySessions(Authentication authentication) {
        User user = getCurrentUser(authentication);
        Student student = studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found for user: " + user.getUsername()));
        StudentAttendanceSummaryDTO summary = attendanceSessionService.getStudentAttendanceSummary(student.getId(), user);
        return ResponseEntity.ok(summary.getRecentSessions());
    }

    @GetMapping("/admin/overview")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AttendanceSessionDTO>> adminSearchSessions(
            @RequestParam Long divisionId,
            @RequestParam(required = false) Long subjectId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            Authentication authentication) {
        User user = getCurrentUser(authentication);
        return ResponseEntity.ok(attendanceSessionService.searchSessionsForAdmin(divisionId, subjectId, date, user));
    }

    private User getCurrentUser(Authentication authentication) {
        if (authentication == null) {
            throw new UnauthorizedAccessException("Unauthenticated request");
        }
        return userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", authentication.getName()));
    }
}
