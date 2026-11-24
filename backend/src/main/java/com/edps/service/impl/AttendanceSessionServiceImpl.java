package com.edps.service.impl;

import com.edps.dto.attendance.*;
import com.edps.entity.*;
import com.edps.entity.enums.AttendanceMethod;
import com.edps.entity.enums.AttendanceStatus;
import com.edps.entity.enums.RoleType;
import com.edps.entity.enums.SessionStatus;
import com.edps.exception.ResourceNotFoundException;
import com.edps.exception.UnauthorizedAccessException;
import com.edps.repository.*;
import com.edps.service.AttendanceSessionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class AttendanceSessionServiceImpl implements AttendanceSessionService {

    @Autowired
    private StudentAttendanceSessionRepository attendanceSessionRepository;

    @Autowired
    private ClassroomAttendanceSessionRepository classroomSessionRepository;

    @Autowired
    private FacultySubjectAssignmentRepository facultySubjectAssignmentRepository;

    @Autowired
    private FacultyAssignmentRepository facultyAssignmentRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @Autowired
    private DivisionRepository divisionRepository;

    @Autowired
    private SemesterRepository semesterRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private AttendanceRecordRepository attendanceRecordRepository;

    @Autowired
    private UserRepository userRepository;

    public static double calculateHaversineDistance(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371000; // Radius of Earth in meters
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    @Override
    @Transactional(readOnly = true)
    public List<FacultyAuthorizedSubjectDTO> getAuthorizedSubjectsForFaculty(User faculty) {
        if (faculty == null) {
            return Collections.emptyList();
        }

        List<FacultySubjectAssignment> subjectAssignments = facultySubjectAssignmentRepository.findByFacultyId(faculty.getId());
        List<FacultyAuthorizedSubjectDTO> dtoList = new ArrayList<>();

        for (FacultySubjectAssignment fsa : subjectAssignments) {
            FacultyAuthorizedSubjectDTO dto = new FacultyAuthorizedSubjectDTO();
            dto.setAssignmentId(fsa.getId());
            if (fsa.getCourse() != null) {
                dto.setCourseId(fsa.getCourse().getId());
                dto.setCourseName(fsa.getCourse().getCourseName());
                dto.setCourseCode(fsa.getCourse().getCourseCode());
            }
            if (fsa.getDepartment() != null) {
                dto.setDepartmentId(fsa.getDepartment().getId());
                dto.setDepartmentCode(fsa.getDepartment().getCode());
            }
            if (fsa.getDivision() != null) {
                dto.setDivisionId(fsa.getDivision().getId());
                dto.setDivisionName(fsa.getDivision().getDivisionName());
            }
            if (fsa.getSemester() != null) {
                dto.setSemesterId(fsa.getSemester().getId());
                dto.setSemesterNumber(fsa.getSemester().getSemesterNumber());
            }
            if (fsa.getSubject() != null) {
                dto.setSubjectId(fsa.getSubject().getId());
                dto.setSubjectCode(fsa.getSubject().getSubjectCode());
                dto.setSubjectName(fsa.getSubject().getSubjectName());
                dto.setCredits(fsa.getSubject().getCredits());
            }
            dtoList.add(dto);
        }

        return dtoList;
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttendanceSessionDTO> getSessionsForClass(Long divisionId, Long subjectId, LocalDate date, String sessionSlot, User currentUser) {
        verifyReadAccess(divisionId, subjectId, currentUser);

        List<StudentAttendanceSession> sessions = attendanceSessionRepository
                .findByDivisionIdAndSubjectIdAndAttendanceDateAndSessionSlot(divisionId, subjectId, date, sessionSlot);

        return sessions.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Override
    public List<AttendanceSessionDTO> recordSessionBatch(AttendanceSessionBatchRequestDTO request, User currentUser) {
        boolean isAdmin = currentUser.getRole() != null && currentUser.getRole().getName() == RoleType.ADMIN;
        if (isAdmin) {
            throw new UnauthorizedAccessException("Admin attendance access is VIEW-ONLY. Marking attendance is forbidden.");
        }

        boolean isFaculty = currentUser.getRole() != null && currentUser.getRole().getName() == RoleType.FACULTY;
        if (!isFaculty) {
            throw new UnauthorizedAccessException("Only authorized faculty members can record attendance.");
        }

        Division division = divisionRepository.findById(request.getDivisionId())
                .orElseThrow(() -> new ResourceNotFoundException("Division", "id", request.getDivisionId()));
        Subject subject = subjectRepository.findById(request.getSubjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Subject", "id", request.getSubjectId()));
        Semester semester = semesterRepository.findById(request.getSemesterId())
                .orElseThrow(() -> new ResourceNotFoundException("Semester", "id", request.getSemesterId()));

        if (subject.getSemester() == null || !subject.getSemester().getId().equals(semester.getId())) {
            throw new UnauthorizedAccessException("Subject does not belong to the selected semester.");
        }

        boolean isAuthorized = facultySubjectAssignmentRepository.isFacultyAuthorizedForSubject(
                currentUser.getId(), request.getCourseId(), division.getId(), semester.getId(), subject.getId());

        if (!isAuthorized) {
            throw new UnauthorizedAccessException("Faculty access violation: You are not authorized to mark attendance for " +
                    subject.getSubjectCode() + " - " + subject.getSubjectName() + " in Division " + division.getDivisionName());
        }

        List<StudentAttendanceSession> savedSessions = new ArrayList<>();
        String currentMonth = request.getAttendanceDate().format(DateTimeFormatter.ofPattern("MMMM yyyy"));

        for (StudentAttendanceEntryDTO entry : request.getRecords()) {
            Student student = studentRepository.findById(entry.getStudentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Student", "id", entry.getStudentId()));

            if (student.getDivision() == null || !student.getDivision().getId().equals(division.getId())) {
                throw new UnauthorizedAccessException("Faculty access violation: Student " + student.getFullName() +
                        " does not belong to authorized division " + division.getDivisionName());
            }

            Optional<StudentAttendanceSession> existing = attendanceSessionRepository
                    .findByStudentIdAndSubjectIdAndAttendanceDateAndSessionSlot(
                            student.getId(), subject.getId(), request.getAttendanceDate(), request.getSessionSlot());

            StudentAttendanceSession sessionRecord;
            if (existing.isPresent()) {
                sessionRecord = existing.get();
                sessionRecord.setStatus(entry.getStatus());
                sessionRecord.setRemarks(entry.getRemarks());
                sessionRecord.setFaculty(currentUser);
                sessionRecord.setVerificationStatus("MANUAL");
                sessionRecord.setAttendanceMethod(AttendanceMethod.MANUAL);
            } else {
                sessionRecord = new StudentAttendanceSession(
                        student, subject, division, semester, currentUser,
                        request.getAttendanceDate(), request.getSessionSlot(),
                        entry.getStatus(), entry.getRemarks()
                );
                sessionRecord.setVerificationStatus("MANUAL");
                sessionRecord.setAttendanceMethod(AttendanceMethod.MANUAL);
            }

            StudentAttendanceSession saved = attendanceSessionRepository.save(sessionRecord);
            savedSessions.add(saved);

            syncCumulativeAttendanceRecord(student, subject, semester, currentMonth);
        }

        return savedSessions.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    // ========================================================
    // LIVE CLASSROOM & RADAR ATTENDANCE WORKFLOW
    // ========================================================

    @Override
    public ClassroomSessionDTO startLiveSession(ClassroomSessionCreateDTO request, User facultyUser) {
        boolean isFaculty = facultyUser.getRole() != null && facultyUser.getRole().getName() == RoleType.FACULTY;
        if (!isFaculty) {
            throw new UnauthorizedAccessException("Only authorized faculty members can initiate an active classroom attendance session.");
        }

        Division division = divisionRepository.findById(request.getDivisionId())
                .orElseThrow(() -> new ResourceNotFoundException("Division", "id", request.getDivisionId()));
        Subject subject = subjectRepository.findById(request.getSubjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Subject", "id", request.getSubjectId()));
        Semester semester = semesterRepository.findById(request.getSemesterId())
                .orElseThrow(() -> new ResourceNotFoundException("Semester", "id", request.getSemesterId()));
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", request.getCourseId()));

        boolean isAuthorized = facultySubjectAssignmentRepository.isFacultyAuthorizedForSubject(
                facultyUser.getId(), course.getId(), division.getId(), semester.getId(), subject.getId());

        if (!isAuthorized) {
            throw new UnauthorizedAccessException("Faculty access violation: You are not authorized to start attendance for " +
                    subject.getSubjectCode() + " - " + subject.getSubjectName() + " in Division " + division.getDivisionName());
        }

        // Close any ongoing active session for this division and subject to prevent split state
        classroomSessionRepository.findFirstByDivisionIdAndSubjectIdAndStatusAndEndTimeAfterOrderByStartTimeDesc(
                division.getId(), subject.getId(), SessionStatus.ACTIVE, LocalDateTime.now())
                .ifPresent(prev -> {
                    prev.setStatus(SessionStatus.ENDED);
                    classroomSessionRepository.save(prev);
                });

        Integer lectureNum = request.getLectureNumber();
        if (lectureNum == null || lectureNum <= 0) {
            lectureNum = classroomSessionRepository.findMaxLectureNumber(subject.getId(), division.getId()) + 1;
        }
        String room = (request.getRoom() != null && !request.getRoom().trim().isEmpty()) ? request.getRoom().trim() : "Room 204";

        String sessionCode = "ATT-" + (1000 + new Random().nextInt(9000));
        ClassroomAttendanceSession session = new ClassroomAttendanceSession(
                sessionCode, facultyUser, course, division, semester, subject,
                LocalDate.now(), request.getSessionSlot(), request.getAttendanceMethod(),
                request.getDurationMinutes(), request.getLatitude(), request.getLongitude(),
                request.getRadiusMeters(), request.getNotes(), lectureNum, room
        );
        ClassroomAttendanceSession savedSession = classroomSessionRepository.save(session);

        // Populate baseline attendance entries for all cohort students in the division
        List<Student> students = studentRepository.findByDivisionId(division.getId());
        for (Student student : students) {
            Optional<StudentAttendanceSession> existing = attendanceSessionRepository
                    .findByStudentIdAndSubjectIdAndAttendanceDateAndSessionSlot(
                            student.getId(), subject.getId(), savedSession.getSessionDate(), savedSession.getSessionSlot());

            StudentAttendanceSession record = existing.orElseGet(StudentAttendanceSession::new);
            record.setStudent(student);
            record.setSubject(subject);
            record.setDivision(division);
            record.setSemester(semester);
            record.setFaculty(facultyUser);
            record.setClassroomSession(savedSession);
            record.setAttendanceDate(savedSession.getSessionDate());
            record.setSessionSlot(savedSession.getSessionSlot());
            record.setStatus(AttendanceStatus.PENDING);
            record.setVerificationStatus("PENDING");
            record.setAttendanceMethod(savedSession.getAttendanceMethod());
            attendanceSessionRepository.save(record);
        }

        return mapToClassroomDTO(savedSession);
    }

    @Override
    @Transactional(readOnly = true)
    public ClassroomSessionDTO getLiveSessionDetails(Long sessionId, User currentUser) {
        ClassroomAttendanceSession session = classroomSessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("ClassroomAttendanceSession", "id", sessionId));

        if (session.getStatus() == SessionStatus.ACTIVE && session.isExpired()) {
            session.setStatus(SessionStatus.EXPIRED);
            classroomSessionRepository.save(session);
        }

        boolean isAdmin = currentUser.getRole() != null && currentUser.getRole().getName() == RoleType.ADMIN;
        boolean isFaculty = currentUser.getRole() != null && currentUser.getRole().getName() == RoleType.FACULTY;
        boolean isStudent = currentUser.getRole() != null && currentUser.getRole().getName() == RoleType.STUDENT;

        if (isFaculty && !isAdmin && !session.getFaculty().getId().equals(currentUser.getId())) {
            throw new UnauthorizedAccessException("Forbidden: You cannot inspect another faculty member's attendance session.");
        }

        if (isStudent) {
            Student student = studentRepository.findByUserId(currentUser.getId())
                    .orElseThrow(() -> new UnauthorizedAccessException("Student profile not found."));
            if (student.getDivision() == null || !student.getDivision().getId().equals(session.getDivision().getId())) {
                throw new UnauthorizedAccessException("Forbidden: This session belongs to division " + session.getDivision().getDivisionName());
            }
        }

        return mapToClassroomDTO(session);
    }

    @Override
    public ClassroomSessionDTO getActiveSessionForCurrentUser(User currentUser) {
        boolean isFaculty = currentUser.getRole() != null && currentUser.getRole().getName() == RoleType.FACULTY;
        if (isFaculty) {
            Optional<ClassroomAttendanceSession> opt = classroomSessionRepository
                    .findFirstByFacultyIdAndStatusOrderByStartTimeDesc(currentUser.getId(), SessionStatus.ACTIVE);
            if (opt.isPresent()) {
                ClassroomAttendanceSession s = opt.get();
                if (s.isExpired()) {
                    s.setStatus(SessionStatus.EXPIRED);
                    classroomSessionRepository.save(s);
                    return null;
                }
                return mapToClassroomDTO(s);
            }
            return null;
        }

        boolean isStudent = currentUser.getRole() != null && currentUser.getRole().getName() == RoleType.STUDENT;
        if (isStudent) {
            Student student = studentRepository.findByUserId(currentUser.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
            if (student.getDivision() != null) {
                Optional<ClassroomAttendanceSession> opt = classroomSessionRepository
                        .findFirstByDivisionIdAndStatusAndEndTimeAfterOrderByStartTimeDesc(
                                student.getDivision().getId(), SessionStatus.ACTIVE, LocalDateTime.now());
                if (opt.isPresent()) {
                    return mapToClassroomDTO(opt.get());
                }
            }
        }

        return null;
    }

    @Override
    public Map<String, Object> verifyStudentLocation(Long sessionId, VerifyLocationRequestDTO request, User studentUser) {
        boolean isStudent = studentUser.getRole() != null && studentUser.getRole().getName() == RoleType.STUDENT;
        if (!isStudent) {
            throw new UnauthorizedAccessException("Only enrolled students can perform location attendance verification.");
        }

        Student student = studentRepository.findByUserId(studentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found for user: " + studentUser.getUsername()));

        ClassroomAttendanceSession session = classroomSessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("ClassroomAttendanceSession", "id", sessionId));

        if (student.getDivision() == null || !student.getDivision().getId().equals(session.getDivision().getId())) {
            throw new UnauthorizedAccessException("Forbidden: This attendance session belongs to another division (" +
                    session.getDivision().getDivisionName() + ").");
        }

        if (session.getStatus() != SessionStatus.ACTIVE || session.isExpired()) {
            throw new IllegalStateException("Attendance session has ended or expired.");
        }

        Map<String, Object> response = new HashMap<>();

        Double classroomLat = session.getLatitude();
        Double classroomLng = session.getLongitude();
        if (classroomLat == null || classroomLng == null) {
            classroomLat = 19.0760;
            classroomLng = 72.8777; // default campus geofence coordinates
        }

        double distanceMeters = calculateHaversineDistance(classroomLat, classroomLng, request.getLatitude(), request.getLongitude());
        double roundedDistance = Math.round(distanceMeters * 10.0) / 10.0;
        int allowedRadius = session.getRadiusMeters() != null ? session.getRadiusMeters() : 50;

        if (request.getAccuracy() != null && request.getAccuracy() > 100.0) {
            response.put("success", false);
            response.put("insideRadius", false);
            response.put("distanceMeters", roundedDistance);
            response.put("allowedRadius", allowedRadius);
            response.put("gpsAccuracy", request.getAccuracy());
            response.put("status", "POOR_ACCURACY");
            response.put("message", "GPS accuracy is insufficient (±" + Math.round(request.getAccuracy()) + "m). Please move near a window or open area and retry.");
            return response;
        }

        boolean inside = distanceMeters <= allowedRadius;

        Optional<StudentAttendanceSession> optRecord = attendanceSessionRepository
                .findByStudentIdAndSubjectIdAndAttendanceDateAndSessionSlot(
                        student.getId(), session.getSubject().getId(), session.getSessionDate(), session.getSessionSlot());

        StudentAttendanceSession record = optRecord.orElseGet(StudentAttendanceSession::new);
        record.setStudent(student);
        record.setSubject(session.getSubject());
        record.setDivision(session.getDivision());
        record.setSemester(session.getSemester());
        record.setFaculty(session.getFaculty());
        record.setClassroomSession(session);
        record.setAttendanceDate(session.getSessionDate());
        record.setSessionSlot(session.getSessionSlot());
        record.setDistanceMeters(roundedDistance);
        record.setGpsAccuracy(request.getAccuracy());
        record.setAttendanceMethod(AttendanceMethod.RADAR_GPS);

        if (!inside) {
            record.setStatus(AttendanceStatus.ABSENT);
            record.setVerificationStatus("OUTSIDE_ZONE");
            record.setRemarks("Outside zone: " + roundedDistance + "m away (Allowed: " + allowedRadius + "m)");
            attendanceSessionRepository.save(record);

            response.put("success", false);
            response.put("insideRadius", false);
            response.put("distanceMeters", roundedDistance);
            response.put("allowedRadius", allowedRadius);
            response.put("status", "OUTSIDE_ZONE");
            response.put("message", "Location check failed: You are " + Math.round(roundedDistance) + "m away from the classroom (Allowed: " + allowedRadius + "m).");
            return response;
        }

        // Inside radius verified
        record.setStatus(AttendanceStatus.PRESENT);
        record.setVerificationStatus("VERIFIED");
        record.setRemarks("Radar verified at distance " + roundedDistance + "m (GPS accuracy: ±" +
                (request.getAccuracy() != null ? Math.round(request.getAccuracy()) : 5) + "m)");
        attendanceSessionRepository.save(record);

        String currentMonth = session.getSessionDate().format(DateTimeFormatter.ofPattern("MMMM yyyy"));
        syncCumulativeAttendanceRecord(student, session.getSubject(), session.getSemester(), currentMonth);

        response.put("success", true);
        response.put("insideRadius", true);
        response.put("distanceMeters", roundedDistance);
        response.put("allowedRadius", allowedRadius);
        response.put("status", "PRESENT");
        response.put("verificationStatus", "VERIFIED");
        response.put("recordedAt", LocalDateTime.now());
        response.put("message", "Attendance verified successfully! You are inside the classroom zone (" + roundedDistance + "m).");
        return response;
    }

    @Override
    public Map<String, Object> markLiveAttendance(Long sessionId, String sessionCode, User studentUser) {
        boolean isStudent = studentUser.getRole() != null && studentUser.getRole().getName() == RoleType.STUDENT;
        if (!isStudent) {
            throw new UnauthorizedAccessException("Only enrolled students can mark live classroom attendance.");
        }

        Student student = studentRepository.findByUserId(studentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found for user: " + studentUser.getUsername()));

        ClassroomAttendanceSession session = classroomSessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("ClassroomAttendanceSession", "id", sessionId));

        if (student.getDivision() == null || !student.getDivision().getId().equals(session.getDivision().getId())) {
            throw new UnauthorizedAccessException("Forbidden: This attendance session belongs to another division.");
        }

        if (session.getStatus() != SessionStatus.ACTIVE || session.isExpired()) {
            throw new IllegalStateException("Attendance session has ended or expired.");
        }

        if (sessionCode != null && !sessionCode.trim().isEmpty() && !sessionCode.trim().equalsIgnoreCase(session.getSessionCode())) {
            throw new IllegalArgumentException("Invalid attendance session PIN / code.");
        }

        Optional<StudentAttendanceSession> optRecord = attendanceSessionRepository
                .findByStudentIdAndSubjectIdAndAttendanceDateAndSessionSlot(
                        student.getId(), session.getSubject().getId(), session.getSessionDate(), session.getSessionSlot());

        if (optRecord.isPresent() && optRecord.get().getStatus() == AttendanceStatus.PRESENT) {
            throw new IllegalArgumentException("Duplicate attendance rejected: Attendance has already been recorded for this student.");
        }

        StudentAttendanceSession record = optRecord.orElseGet(StudentAttendanceSession::new);
        record.setStudent(student);
        record.setSubject(session.getSubject());
        record.setDivision(session.getDivision());
        record.setSemester(session.getSemester());
        record.setFaculty(session.getFaculty());
        record.setClassroomSession(session);
        record.setAttendanceDate(session.getSessionDate());
        record.setSessionSlot(session.getSessionSlot());
        record.setStatus(AttendanceStatus.PRESENT);
        record.setVerificationStatus("VERIFIED");
        record.setAttendanceMethod(AttendanceMethod.LIVE_CLASSROOM);
        record.setRemarks("Classroom live session verified");
        attendanceSessionRepository.save(record);

        String currentMonth = session.getSessionDate().format(DateTimeFormatter.ofPattern("MMMM yyyy"));
        syncCumulativeAttendanceRecord(student, session.getSubject(), session.getSemester(), currentMonth);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("status", "PRESENT");
        response.put("verificationStatus", "VERIFIED");
        response.put("recordedAt", LocalDateTime.now());
        response.put("message", "Live classroom attendance recorded successfully.");
        return response;
    }

    @Override
    public ClassroomSessionDTO endLiveSession(Long sessionId, User facultyUser) {
        ClassroomAttendanceSession session = classroomSessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("ClassroomAttendanceSession", "id", sessionId));

        boolean isAdmin = facultyUser.getRole() != null && facultyUser.getRole().getName() == RoleType.ADMIN;
        if (!isAdmin && !session.getFaculty().getId().equals(facultyUser.getId())) {
            throw new UnauthorizedAccessException("Forbidden: You cannot end another faculty member's attendance session.");
        }

        session.setStatus(SessionStatus.ENDED);
        session.setEndTime(LocalDateTime.now());
        ClassroomAttendanceSession ended = classroomSessionRepository.save(session);

        // Any student still PENDING upon lecture termination defaults to ABSENT
        List<StudentAttendanceSession> records = attendanceSessionRepository
                .findByDivisionIdAndSubjectIdAndAttendanceDateAndSessionSlot(
                        session.getDivision().getId(), session.getSubject().getId(),
                        session.getSessionDate(), session.getSessionSlot());
        for (StudentAttendanceSession r : records) {
            if (r.getStatus() == AttendanceStatus.PENDING) {
                r.setStatus(AttendanceStatus.ABSENT);
                r.setVerificationStatus("UNVERIFIED");
                r.setRemarks("Session closed without attendance check-in");
                attendanceSessionRepository.save(r);
            }
        }

        String currentMonth = session.getSessionDate().format(DateTimeFormatter.ofPattern("MMMM yyyy"));
        List<Student> students = studentRepository.findByDivisionId(session.getDivision().getId());
        for (Student student : students) {
            syncCumulativeAttendanceRecord(student, session.getSubject(), session.getSemester(), currentMonth);
        }

        return mapToClassroomDTO(ended);
    }

    @Override
    public ClassroomSessionDTO pauseOrResumeLiveSession(Long sessionId, User facultyUser) {
        ClassroomAttendanceSession session = classroomSessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("ClassroomAttendanceSession", "id", sessionId));

        boolean isAdmin = facultyUser.getRole() != null && facultyUser.getRole().getName() == RoleType.ADMIN;
        if (!isAdmin && !session.getFaculty().getId().equals(facultyUser.getId())) {
            throw new UnauthorizedAccessException("Forbidden: You cannot alter another faculty member's attendance session.");
        }

        if (session.getStatus() == SessionStatus.ACTIVE) {
            session.setStatus(SessionStatus.PAUSED);
        } else if (session.getStatus() == SessionStatus.PAUSED) {
            session.setStatus(SessionStatus.ACTIVE);
        }
        ClassroomAttendanceSession updated = classroomSessionRepository.save(session);
        return mapToClassroomDTO(updated);
    }

    @Override
    public LiveSessionStudentEntryDTO manualAttendanceOverride(Long sessionId, ManualAttendanceOverrideDTO request, User facultyUser) {
        ClassroomAttendanceSession session = classroomSessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("ClassroomAttendanceSession", "id", sessionId));

        boolean isAdmin = facultyUser.getRole() != null && facultyUser.getRole().getName() == RoleType.ADMIN;
        if (!isAdmin && !session.getFaculty().getId().equals(facultyUser.getId())) {
            throw new UnauthorizedAccessException("Forbidden: You cannot alter student attendance for another faculty member's session.");
        }

        Student student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", request.getStudentId()));

        Optional<StudentAttendanceSession> optRecord = attendanceSessionRepository
                .findByStudentIdAndSubjectIdAndAttendanceDateAndSessionSlot(
                        student.getId(), session.getSubject().getId(), session.getSessionDate(), session.getSessionSlot());

        StudentAttendanceSession record = optRecord.orElseGet(StudentAttendanceSession::new);
        record.setStudent(student);
        record.setSubject(session.getSubject());
        record.setDivision(session.getDivision());
        record.setSemester(session.getSemester());
        record.setFaculty(session.getFaculty());
        record.setClassroomSession(session);
        record.setAttendanceDate(session.getSessionDate());
        record.setSessionSlot(session.getSessionSlot());

        record.setPreviousStatus(record.getStatus());
        record.setStatus(request.getStatus());
        record.setAuditedBy(facultyUser);
        record.setAuditedAt(LocalDateTime.now());
        record.setAuditReason(request.getReason() != null ? request.getReason() : "Manual faculty correction");
        record.setVerificationStatus("RECORDED");
        record.setAttendanceMethod(AttendanceMethod.MANUAL);

        StudentAttendanceSession saved = attendanceSessionRepository.save(record);

        String currentMonth = session.getSessionDate().format(DateTimeFormatter.ofPattern("MMMM yyyy"));
        syncCumulativeAttendanceRecord(student, session.getSubject(), session.getSemester(), currentMonth);

        LiveSessionStudentEntryDTO entry = new LiveSessionStudentEntryDTO();
        entry.setStudentId(student.getId());
        entry.setRollNumber(student.getRollNumber());
        entry.setStudentName(student.getFullName());
        entry.setStatus(saved.getStatus().name());
        entry.setVerificationStatus(saved.getVerificationStatus());
        entry.setDistanceMeters(saved.getDistanceMeters());
        entry.setGpsAccuracy(saved.getGpsAccuracy());
        entry.setMethod(saved.getAttendanceMethod() != null ? saved.getAttendanceMethod().name() : "MANUAL");
        entry.setRecordedAt(saved.getAuditedAt() != null ? saved.getAuditedAt() : saved.getRecordedAt());
        entry.setAuditedBy(facultyUser.getFullName());
        entry.setAuditReason(saved.getAuditReason());
        return entry;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getMyTeachingSubjectsWithStats(User facultyUser) {
        List<FacultySubjectAssignment> assignments = facultySubjectAssignmentRepository.findByFacultyId(facultyUser.getId());
        List<Map<String, Object>> result = new ArrayList<>();

        for (FacultySubjectAssignment fsa : assignments) {
            Map<String, Object> map = new HashMap<>();
            map.put("assignmentId", fsa.getId());
            if (fsa.getCourse() != null) {
                map.put("courseId", fsa.getCourse().getId());
                map.put("courseName", fsa.getCourse().getCourseName());
                map.put("courseCode", fsa.getCourse().getCourseCode());
            }
            if (fsa.getDepartment() != null) {
                map.put("departmentId", fsa.getDepartment().getId());
                map.put("departmentCode", fsa.getDepartment().getCode());
                map.put("departmentName", fsa.getDepartment().getName());
            }
            if (fsa.getDivision() != null) {
                map.put("divisionId", fsa.getDivision().getId());
                map.put("divisionName", fsa.getDivision().getDivisionName());
                long count = studentRepository.countByDivisionId(fsa.getDivision().getId());
                map.put("studentCount", count);
            }
            if (fsa.getSemester() != null) {
                map.put("semesterId", fsa.getSemester().getId());
                map.put("semesterNumber", fsa.getSemester().getSemesterNumber());
            }
            if (fsa.getSubject() != null) {
                map.put("subjectId", fsa.getSubject().getId());
                map.put("subjectCode", fsa.getSubject().getSubjectCode());
                map.put("subjectName", fsa.getSubject().getSubjectName());
                map.put("credits", fsa.getSubject().getCredits());

                if (fsa.getDivision() != null) {
                    Long subId = fsa.getSubject().getId();
                    Long divId = fsa.getDivision().getId();

                    // Next suggested lecture number
                    Integer nextLec = classroomSessionRepository.findMaxLectureNumber(subId, divId) + 1;
                    map.put("nextLectureNumber", nextLec);

                    // Today's attendance status
                    boolean takenToday = classroomSessionRepository.existsBySubjectIdAndDivisionIdAndSessionDate(subId, divId, LocalDate.now());
                    map.put("todayAttendanceStatus", takenToday ? "TAKEN" : "NOT_TAKEN");

                    // Last lecture information
                    Optional<ClassroomAttendanceSession> lastSessionOpt = classroomSessionRepository
                            .findFirstBySubjectIdAndDivisionIdOrderBySessionDateDescStartTimeDesc(subId, divId);
                    if (lastSessionOpt.isPresent()) {
                        ClassroomAttendanceSession lastS = lastSessionOpt.get();
                        Map<String, Object> lastLecMap = new HashMap<>();
                        lastLecMap.put("lectureNumber", lastS.getLectureNumber());
                        lastLecMap.put("date", lastS.getSessionDate() != null ? lastS.getSessionDate().toString() : "");
                        lastLecMap.put("room", lastS.getRoom());
                        lastLecMap.put("sessionSlot", lastS.getSessionSlot());
                        map.put("lastLecture", lastLecMap);
                    } else {
                        map.put("lastLecture", null);
                    }

                    // Average attendance % across division students for this subject
                    long totalSessions = attendanceSessionRepository.countByDivisionIdAndSubjectId(divId, subId);
                    long presentSessions = attendanceSessionRepository.countByDivisionIdAndSubjectIdAndStatus(divId, subId, AttendanceStatus.PRESENT);
                    long lateSessions = attendanceSessionRepository.countByDivisionIdAndSubjectIdAndStatus(divId, subId, AttendanceStatus.LATE);
                    double avgPct = totalSessions > 0 ? ((presentSessions + lateSessions) * 100.0) / totalSessions : 85.0;
                    map.put("attendancePercentage", Math.round(avgPct * 10.0) / 10.0);

                    Optional<ClassroomAttendanceSession> activeOpt = classroomSessionRepository
                            .findFirstByDivisionIdAndSubjectIdAndStatusAndEndTimeAfterOrderByStartTimeDesc(
                                    divId, subId, SessionStatus.ACTIVE, LocalDateTime.now());
                    map.put("hasActiveSession", activeOpt.isPresent());
                    activeOpt.ifPresent(s -> {
                        map.put("activeSessionId", s.getId());
                        map.put("activeSessionCode", s.getSessionCode());
                        map.put("activeSessionMethod", s.getAttendanceMethod().name());
                        map.put("activeLectureNumber", s.getLectureNumber());
                        map.put("activeRoom", s.getRoom());
                    });
                }
            }
            map.put("academicYear", fsa.getAcademicYear());
            result.add(map);
        }

        return result;
    }

    private ClassroomSessionDTO mapToClassroomDTO(ClassroomAttendanceSession s) {
        ClassroomSessionDTO dto = new ClassroomSessionDTO();
        dto.setId(s.getId());
        dto.setSessionCode(s.getSessionCode());
        dto.setFacultyId(s.getFaculty().getId());
        dto.setFacultyName(s.getFaculty().getFullName());
        dto.setCourseId(s.getCourse().getId());
        dto.setCourseName(s.getCourse().getCourseName());
        dto.setCourseCode(s.getCourse().getCourseCode());
        dto.setDivisionId(s.getDivision().getId());
        dto.setDivisionName(s.getDivision().getDivisionName());
        dto.setSemesterId(s.getSemester().getId());
        dto.setSemesterNumber(s.getSemester().getSemesterNumber());
        dto.setSubjectId(s.getSubject().getId());
        dto.setSubjectCode(s.getSubject().getSubjectCode());
        dto.setSubjectName(s.getSubject().getSubjectName());
        dto.setSessionDate(s.getSessionDate());
        dto.setSessionSlot(s.getSessionSlot());
        dto.setAttendanceMethod(s.getAttendanceMethod() != null ? s.getAttendanceMethod().name() : "LIVE_CLASSROOM");
        dto.setStatus(s.getStatus().name());
        dto.setStartTime(s.getStartTime());
        dto.setEndTime(s.getEndTime());
        dto.setDurationMinutes(s.getDurationMinutes());
        dto.setLatitude(s.getLatitude());
        dto.setLongitude(s.getLongitude());
        dto.setRadiusMeters(s.getRadiusMeters());
        dto.setNotes(s.getNotes());
        dto.setLectureNumber(s.getLectureNumber());
        dto.setRoom(s.getRoom());

        long remainingSec = 0;
        if (s.getStatus() == SessionStatus.ACTIVE && s.getEndTime() != null) {
            remainingSec = Math.max(0, Duration.between(LocalDateTime.now(), s.getEndTime()).getSeconds());
        }
        dto.setRemainingSeconds(remainingSec);

        List<Student> cohort = studentRepository.findByDivisionId(s.getDivision().getId());
        dto.setTotalStudents(cohort.size());

        List<StudentAttendanceSession> records = attendanceSessionRepository
                .findByDivisionIdAndSubjectIdAndAttendanceDateAndSessionSlot(
                        s.getDivision().getId(), s.getSubject().getId(), s.getSessionDate(), s.getSessionSlot());

        Map<Long, StudentAttendanceSession> recordMap = records.stream()
                .collect(Collectors.toMap(r -> r.getStudent().getId(), r -> r, (r1, r2) -> r1));

        int pres = 0;
        int late = 0;
        int abs = 0;
        int pend = 0;
        int outZone = 0;

        List<LiveSessionStudentEntryDTO> studentEntries = new ArrayList<>();
        for (Student st : cohort) {
            LiveSessionStudentEntryDTO entry = new LiveSessionStudentEntryDTO();
            entry.setStudentId(st.getId());
            entry.setRollNumber(st.getRollNumber());
            entry.setStudentName(st.getFullName());

            StudentAttendanceSession r = recordMap.get(st.getId());
            if (r != null) {
                entry.setStatus(r.getStatus() != null ? r.getStatus().name() : "PENDING");
                entry.setVerificationStatus(r.getVerificationStatus() != null ? r.getVerificationStatus() : "RECORDED");
                entry.setDistanceMeters(r.getDistanceMeters());
                entry.setGpsAccuracy(r.getGpsAccuracy());
                entry.setMethod(r.getAttendanceMethod() != null ? r.getAttendanceMethod().name() : s.getAttendanceMethod().name());
                entry.setRecordedAt(r.getAuditedAt() != null ? r.getAuditedAt() : r.getRecordedAt());
                if (r.getAuditedBy() != null) {
                    entry.setAuditedBy(r.getAuditedBy().getFullName());
                    entry.setAuditReason(r.getAuditReason());
                }

                if (r.getStatus() == AttendanceStatus.PRESENT) pres++;
                else if (r.getStatus() == AttendanceStatus.LATE) late++;
                else if (r.getStatus() == AttendanceStatus.ABSENT) abs++;
                else pend++;

                if ("OUTSIDE_ZONE".equalsIgnoreCase(r.getVerificationStatus())) outZone++;
            } else {
                entry.setStatus("PENDING");
                entry.setVerificationStatus("PENDING");
                entry.setMethod(s.getAttendanceMethod().name());
                pend++;
            }
            studentEntries.add(entry);
        }

        studentEntries.sort(Comparator.comparing(LiveSessionStudentEntryDTO::getRollNumber, Comparator.nullsLast(String::compareTo)));

        dto.setPresentCount(pres);
        dto.setLateCount(late);
        dto.setAbsentCount(abs);
        dto.setPendingCount(pend);
        dto.setOutsideZoneCount(outZone);
        dto.setStudents(studentEntries);

        int attended = pres + late;
        double pct = cohort.size() > 0 ? (attended * 100.0) / cohort.size() : 0.0;
        dto.setAttendancePercentage(Math.round(pct * 10.0) / 10.0);

        return dto;
    }

    @Override
    @Transactional(readOnly = true)
    public StudentAttendanceSummaryDTO getStudentAttendanceSummary(Long studentId, User currentUser) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));

        boolean isStudent = currentUser.getRole() != null && currentUser.getRole().getName() == RoleType.STUDENT;
        if (isStudent) {
            Student currentStudent = studentRepository.findByUserId(currentUser.getId())
                    .orElseThrow(() -> new UnauthorizedAccessException("Student profile not found for user."));
            if (!currentStudent.getId().equals(studentId)) {
                throw new UnauthorizedAccessException("Strictly prohibited from viewing another student's attendance records.");
            }
        }

        boolean isFaculty = currentUser.getRole() != null && currentUser.getRole().getName() == RoleType.FACULTY;
        if (isFaculty) {
            List<FacultyAssignment> assignments = facultyAssignmentRepository.findByFacultyId(currentUser.getId());
            List<Long> allowedDivIds = assignments.stream().map(a -> a.getDivision().getId()).collect(Collectors.toList());
            if (student.getDivision() == null || !allowedDivIds.contains(student.getDivision().getId())) {
                throw new UnauthorizedAccessException("Faculty access violation: You are restricted to students in your assigned classes.");
            }
        }

        StudentAttendanceSummaryDTO summary = new StudentAttendanceSummaryDTO();
        summary.setStudentId(student.getId());
        summary.setStudentName(student.getFullName());
        summary.setRollNumber(student.getRollNumber());
        summary.setDivisionName(student.getDivision() != null ? student.getDivision().getDivisionName() : "N/A");
        summary.setSemesterNumber(student.getCurrentSemester() != null ? student.getCurrentSemester().getSemesterNumber() :
                (student.getSemester() != null ? student.getSemester().getSemesterNumber() : 1));
        summary.setCourseName(student.getCourse() != null ? student.getCourse().getCourseName() : "Degree Program");

        List<StudentAttendanceSession> allSessions = attendanceSessionRepository.findByStudentIdOrderByAttendanceDateDesc(studentId);

        if (!allSessions.isEmpty()) {
            List<StudentAttendanceSession> evaluatedSessions = allSessions.stream()
                    .filter(s -> s.getStatus() != AttendanceStatus.PENDING)
                    .collect(Collectors.toList());

            int total = evaluatedSessions.size();
            int present = (int) evaluatedSessions.stream().filter(s -> s.getStatus() == AttendanceStatus.PRESENT).count();
            int late = (int) evaluatedSessions.stream().filter(s -> s.getStatus() == AttendanceStatus.LATE).count();
            int absent = (int) evaluatedSessions.stream().filter(s -> s.getStatus() == AttendanceStatus.ABSENT).count();

            int attended = present + late;
            double overallPct = total > 0 ? (attended * 100.0) / total : 0.0;

            summary.setTotalClasses(total);
            summary.setPresentCount(present);
            summary.setLateCount(late);
            summary.setAbsentCount(absent);
            summary.setOverallPercentage(Math.round(overallPct * 10.0) / 10.0);
            summary.setOverallStatus(overallPct >= 75.0 ? "REGULAR" : (overallPct >= 60.0 ? "WARNING" : "CRITICAL"));

            Map<Long, List<StudentAttendanceSession>> bySubject = evaluatedSessions.stream()
                    .collect(Collectors.groupingBy(s -> s.getSubject().getId()));

            List<SubjectAttendanceSummaryDTO> subjectSummaries = new ArrayList<>();
            for (Map.Entry<Long, List<StudentAttendanceSession>> entry : bySubject.entrySet()) {
                List<StudentAttendanceSession> subSessions = entry.getValue();
                Subject sub = subSessions.get(0).getSubject();

                int subTotal = subSessions.size();
                int subPres = (int) subSessions.stream().filter(s -> s.getStatus() == AttendanceStatus.PRESENT).count();
                int subLate = (int) subSessions.stream().filter(s -> s.getStatus() == AttendanceStatus.LATE).count();
                int subAbs = (int) subSessions.stream().filter(s -> s.getStatus() == AttendanceStatus.ABSENT).count();
                double subPct = subTotal > 0 ? ((subPres + subLate) * 100.0) / subTotal : 0.0;

                SubjectAttendanceSummaryDTO sDto = new SubjectAttendanceSummaryDTO();
                sDto.setSubjectId(sub.getId());
                sDto.setSubjectCode(sub.getSubjectCode());
                sDto.setSubjectName(sub.getSubjectName());
                sDto.setTotalClasses(subTotal);
                sDto.setPresentCount(subPres);
                sDto.setLateCount(subLate);
                sDto.setAbsentCount(subAbs);
                sDto.setPercentage(Math.round(subPct * 10.0) / 10.0);
                sDto.setComplianceStatus(subPct >= 75.0 ? "REGULAR" : (subPct >= 60.0 ? "WARNING" : "CRITICAL"));
                subjectSummaries.add(sDto);
            }
            summary.setSubjectSummaries(subjectSummaries);
            summary.setRecentSessions(allSessions.stream().limit(30).map(this::mapToDTO).collect(Collectors.toList()));
        } else {
            List<AttendanceRecord> records = attendanceRecordRepository.findByStudentIdOrderByRecordedAtDesc(studentId);
            int totalLec = records.stream().mapToInt(AttendanceRecord::getTotalLectures).sum();
            int attLec = records.stream().mapToInt(AttendanceRecord::getAttendedLectures).sum();
            double pct = totalLec > 0 ? (attLec * 100.0) / totalLec : 0.0;

            summary.setTotalClasses(totalLec);
            summary.setPresentCount(attLec);
            summary.setAbsentCount(Math.max(0, totalLec - attLec));
            summary.setLateCount(0);
            summary.setOverallPercentage(Math.round(pct * 10.0) / 10.0);
            summary.setOverallStatus(pct >= 75.0 ? "REGULAR" : (pct >= 60.0 ? "WARNING" : "CRITICAL"));

            List<SubjectAttendanceSummaryDTO> subjectSummaries = new ArrayList<>();
            for (AttendanceRecord ar : records) {
                SubjectAttendanceSummaryDTO sDto = new SubjectAttendanceSummaryDTO();
                sDto.setSubjectId(ar.getSubject().getId());
                sDto.setSubjectCode(ar.getSubject().getSubjectCode());
                sDto.setSubjectName(ar.getSubject().getSubjectName());
                sDto.setTotalClasses(ar.getTotalLectures());
                sDto.setPresentCount(ar.getAttendedLectures());
                sDto.setAbsentCount(Math.max(0, ar.getTotalLectures() - ar.getAttendedLectures()));
                sDto.setLateCount(0);
                double subPct = ar.getAttendancePercentage() != null ? ar.getAttendancePercentage().doubleValue() : 0.0;
                sDto.setPercentage(Math.round(subPct * 10.0) / 10.0);
                sDto.setComplianceStatus(subPct >= 75.0 ? "REGULAR" : (subPct >= 60.0 ? "WARNING" : "CRITICAL"));
                subjectSummaries.add(sDto);
            }
            summary.setSubjectSummaries(subjectSummaries);
        }

        return summary;
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttendanceSessionDTO> searchSessionsForAdmin(Long divisionId, Long subjectId, LocalDate date, User currentUser) {
        boolean isAdmin = currentUser.getRole() != null && currentUser.getRole().getName() == RoleType.ADMIN;
        if (!isAdmin) {
            throw new UnauthorizedAccessException("Admin search access restricted to administrative staff.");
        }

        List<StudentAttendanceSession> list = attendanceSessionRepository.searchSessions(divisionId, subjectId, date);
        return list.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    private void syncCumulativeAttendanceRecord(Student student, Subject subject, Semester semester, String month) {
        long presentSessions = attendanceSessionRepository.countByStudentIdAndSubjectIdAndStatus(
                student.getId(), subject.getId(), AttendanceStatus.PRESENT);
        long lateSessions = attendanceSessionRepository.countByStudentIdAndSubjectIdAndStatus(
                student.getId(), subject.getId(), AttendanceStatus.LATE);
        long absentSessions = attendanceSessionRepository.countByStudentIdAndSubjectIdAndStatus(
                student.getId(), subject.getId(), AttendanceStatus.ABSENT);

        int total = (int) (presentSessions + lateSessions + absentSessions);
        int attended = (int) (presentSessions + lateSessions);
        if (total == 0) return;

        BigDecimal percentage = BigDecimal.valueOf((attended * 100.0) / total).setScale(2, RoundingMode.HALF_UP);

        Optional<AttendanceRecord> optRecord = attendanceRecordRepository
                .findByStudentIdAndSubjectIdAndSemesterId(student.getId(), subject.getId(), semester.getId());

        AttendanceRecord record;
        if (optRecord.isPresent()) {
            record = optRecord.get();
            record.setTotalLectures(total);
            record.setAttendedLectures(attended);
            record.setAttendancePercentage(percentage);
            record.setRecordMonth(month);
        } else {
            record = new AttendanceRecord(student, subject, semester, total, attended, percentage, month);
        }
        attendanceRecordRepository.save(record);
    }

    @Override
    @Transactional(readOnly = true)
    public Integer getNextLectureNumber(Long subjectId, Long divisionId, User facultyUser) {
        boolean isFaculty = facultyUser.getRole() != null && facultyUser.getRole().getName() == RoleType.FACULTY;
        boolean isAdmin = facultyUser.getRole() != null && facultyUser.getRole().getName() == RoleType.ADMIN;
        if (!isFaculty && !isAdmin) {
            throw new UnauthorizedAccessException("Only faculty or administrators can query lecture numbers.");
        }
        return classroomSessionRepository.findMaxLectureNumber(subjectId, divisionId) + 1;
    }

    @Override
    public ClassroomSessionDTO bulkMarkAttendance(Long sessionId, String statusStr, User facultyUser) {
        boolean isFaculty = facultyUser.getRole() != null && facultyUser.getRole().getName() == RoleType.FACULTY;
        if (!isFaculty) {
            throw new UnauthorizedAccessException("Forbidden: Only authorized faculty members can update session attendance.");
        }

        ClassroomAttendanceSession session = classroomSessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("ClassroomAttendanceSession", "id", sessionId));

        if (!session.getFaculty().getId().equals(facultyUser.getId())) {
            throw new UnauthorizedAccessException("Forbidden: You cannot modify attendance for another faculty member's session.");
        }

        AttendanceStatus targetStatus;
        try {
            targetStatus = AttendanceStatus.valueOf(statusStr.toUpperCase());
        } catch (Exception e) {
            targetStatus = AttendanceStatus.PRESENT;
        }

        List<Student> cohort = studentRepository.findByDivisionId(session.getDivision().getId());
        List<StudentAttendanceSession> records = attendanceSessionRepository
                .findByDivisionIdAndSubjectIdAndAttendanceDateAndSessionSlot(
                        session.getDivision().getId(), session.getSubject().getId(),
                        session.getSessionDate(), session.getSessionSlot());
        Map<Long, StudentAttendanceSession> recordMap = records.stream()
                .collect(Collectors.toMap(r -> r.getStudent().getId(), r -> r, (r1, r2) -> r1));

        String currentMonth = session.getSessionDate().format(DateTimeFormatter.ofPattern("MMMM yyyy"));

        for (Student st : cohort) {
            StudentAttendanceSession r = recordMap.get(st.getId());
            if (r == null) {
                r = new StudentAttendanceSession(st, session.getSubject(), session.getDivision(),
                        session.getSemester(), facultyUser, session.getSessionDate(), session.getSessionSlot(),
                        targetStatus, "Bulk " + targetStatus + " update by instructor");
                r.setClassroomSession(session);
            } else {
                r.setPreviousStatus(r.getStatus());
                r.setStatus(targetStatus);
            }
            r.setVerificationStatus("RECORDED");
            r.setAttendanceMethod(session.getAttendanceMethod());
            r.setAuditedBy(facultyUser);
            r.setAuditedAt(LocalDateTime.now());
            r.setAuditReason("Bulk " + targetStatus + " update by instructor");
            attendanceSessionRepository.save(r);
            syncCumulativeAttendanceRecord(st, session.getSubject(), session.getSemester(), currentMonth);
        }

        return mapToClassroomDTO(session);
    }

    @Override
    public ClassroomSessionDTO saveAttendanceBatch(Long sessionId, List<Map<String, String>> studentUpdates, User facultyUser) {
        boolean isFaculty = facultyUser.getRole() != null && facultyUser.getRole().getName() == RoleType.FACULTY;
        if (!isFaculty) {
            throw new UnauthorizedAccessException("Forbidden: Only authorized faculty members can persist session attendance.");
        }

        ClassroomAttendanceSession session = classroomSessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("ClassroomAttendanceSession", "id", sessionId));

        if (!session.getFaculty().getId().equals(facultyUser.getId())) {
            throw new UnauthorizedAccessException("Forbidden: You cannot modify attendance for another faculty member's session.");
        }

        String currentMonth = session.getSessionDate().format(DateTimeFormatter.ofPattern("MMMM yyyy"));

        if (studentUpdates != null) {
            for (Map<String, String> upd : studentUpdates) {
                try {
                    Long studentId = Long.parseLong(String.valueOf(upd.get("studentId")));
                    String statusStr = upd.get("status");
                    AttendanceStatus st = AttendanceStatus.valueOf(statusStr.toUpperCase());

                    Optional<StudentAttendanceSession> recOpt = attendanceSessionRepository
                            .findByStudentIdAndSubjectIdAndAttendanceDateAndSessionSlot(
                                    studentId, session.getSubject().getId(), session.getSessionDate(), session.getSessionSlot());

                    StudentAttendanceSession rec = recOpt.orElseGet(StudentAttendanceSession::new);
                    if (rec.getId() == null) {
                        Student student = studentRepository.findById(studentId).orElse(null);
                        if (student == null) continue;
                        rec.setStudent(student);
                        rec.setSubject(session.getSubject());
                        rec.setDivision(session.getDivision());
                        rec.setSemester(session.getSemester());
                        rec.setFaculty(session.getFaculty());
                        rec.setClassroomSession(session);
                        rec.setAttendanceDate(session.getSessionDate());
                        rec.setSessionSlot(session.getSessionSlot());
                    }
                    rec.setPreviousStatus(rec.getStatus());
                    rec.setStatus(st);
                    rec.setVerificationStatus("RECORDED");
                    rec.setAuditedBy(facultyUser);
                    rec.setAuditedAt(LocalDateTime.now());
                    rec.setAuditReason("Instructor saved attendance");
                    attendanceSessionRepository.save(rec);
                    syncCumulativeAttendanceRecord(rec.getStudent(), session.getSubject(), session.getSemester(), currentMonth);
                } catch (Exception ex) {
                    // Ignore malformed student entries
                }
            }
        }

        return mapToClassroomDTO(session);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ClassroomSessionDTO> getFacultySessionHistory(Long subjectId, Long divisionId, LocalDate date, String month, User facultyUser) {
        boolean isFaculty = facultyUser.getRole() != null && facultyUser.getRole().getName() == RoleType.FACULTY;
        boolean isAdmin = facultyUser.getRole() != null && facultyUser.getRole().getName() == RoleType.ADMIN;
        if (!isFaculty && !isAdmin) {
            throw new UnauthorizedAccessException("Only faculty and administration can view attendance history.");
        }

        Long fId = isAdmin ? null : facultyUser.getId();
        List<ClassroomAttendanceSession> list;
        if (fId != null) {
            list = classroomSessionRepository.findFacultySessionsFiltered(fId, subjectId, divisionId, date);
        } else {
            list = classroomSessionRepository.findAll();
        }

        if (month != null && !month.trim().isEmpty()) {
            list = list.stream().filter(s -> {
                String m = s.getSessionDate().format(DateTimeFormatter.ofPattern("MMMM yyyy"));
                return m.equalsIgnoreCase(month.trim()) || m.toLowerCase().contains(month.trim().toLowerCase());
            }).collect(Collectors.toList());
        }

        return list.stream().map(this::mapToClassroomDTO).collect(Collectors.toList());
    }

    private void verifyReadAccess(Long divisionId, Long subjectId, User currentUser) {
        boolean isAdmin = currentUser.getRole() != null && currentUser.getRole().getName() == RoleType.ADMIN;
        if (isAdmin) return;

        boolean isFaculty = currentUser.getRole() != null && currentUser.getRole().getName() == RoleType.FACULTY;
        if (isFaculty) {
            boolean authorized = facultySubjectAssignmentRepository.existsByFacultyIdAndDivisionIdAndSubjectId(
                    currentUser.getId(), divisionId, subjectId);
            if (!authorized) {
                List<FacultyAssignment> divAssignments = facultyAssignmentRepository.findByFacultyId(currentUser.getId());
                boolean divAllowed = divAssignments.stream().anyMatch(a -> a.getDivision().getId().equals(divisionId));
                if (!divAllowed) {
                    throw new UnauthorizedAccessException("Faculty access violation: Division is outside your assigned cohort.");
                }
            }
            return;
        }

        boolean isStudent = currentUser.getRole() != null && currentUser.getRole().getName() == RoleType.STUDENT;
        if (isStudent) {
            Student student = studentRepository.findByUserId(currentUser.getId())
                    .orElseThrow(() -> new UnauthorizedAccessException("Student profile not found."));
            if (student.getDivision() == null || !student.getDivision().getId().equals(divisionId)) {
                throw new UnauthorizedAccessException("Student restricted to own division records.");
            }
            return;
        }

        throw new UnauthorizedAccessException("Unauthenticated or unauthorized request.");
    }

    private AttendanceSessionDTO mapToDTO(StudentAttendanceSession s) {
        AttendanceSessionDTO dto = new AttendanceSessionDTO();
        dto.setId(s.getId());
        dto.setStudentId(s.getStudent().getId());
        dto.setStudentRollNumber(s.getStudent().getRollNumber());
        dto.setStudentName(s.getStudent().getFullName());
        dto.setSubjectId(s.getSubject().getId());
        dto.setSubjectCode(s.getSubject().getSubjectCode());
        dto.setSubjectName(s.getSubject().getSubjectName());
        dto.setDivisionId(s.getDivision().getId());
        dto.setDivisionName(s.getDivision().getDivisionName());
        dto.setSemesterId(s.getSemester().getId());
        dto.setSemesterNumber(s.getSemester().getSemesterNumber());
        dto.setFacultyId(s.getFaculty().getId());
        dto.setFacultyName(s.getFaculty().getFullName());
        dto.setFacultyIdNumber(s.getFaculty().getUsername());
        dto.setAttendanceDate(s.getAttendanceDate());
        dto.setSessionSlot(s.getSessionSlot());
        dto.setStatus(s.getStatus());
        dto.setRemarks(s.getRemarks());
        dto.setRecordedAt(s.getRecordedAt());
        return dto;
    }
}
