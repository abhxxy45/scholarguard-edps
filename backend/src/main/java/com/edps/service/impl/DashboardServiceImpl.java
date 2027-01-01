package com.edps.service.impl;

import com.edps.dto.academic.AcademicProgressDTO;
import com.edps.dto.dashboard.*;
import com.edps.dto.prediction.PredictionResponseDTO;
import com.edps.entity.*;
import com.edps.entity.enums.BacklogStatus;
import com.edps.entity.enums.InterventionStatus;
import com.edps.entity.enums.RiskCategory;
import com.edps.entity.enums.RoleType;
import com.edps.exception.ResourceNotFoundException;
import com.edps.repository.*;
import com.edps.service.AcademicPerformanceService;
import com.edps.service.DashboardService;
import com.edps.service.PredictionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import com.edps.entity.enums.SessionStatus;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class DashboardServiceImpl implements DashboardService {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private MLPredictionRepository predictionRepository;

    @Autowired
    private AttendanceRecordRepository attendanceRecordRepository;

    @Autowired
    private AcademicAssessmentRepository assessmentRepository;

    @Autowired
    private SemesterResultRepository semesterResultRepository;

    @Autowired
    private BacklogRecordRepository backlogRecordRepository;

    @Autowired
    private InterventionRepository interventionRepository;

    @Autowired
    private FacultyAssignmentRepository facultyAssignmentRepository;

    @Autowired
    private FacultySubjectAssignmentRepository facultySubjectAssignmentRepository;

    @Autowired
    private ClassroomAttendanceSessionRepository classroomSessionRepository;

    @Autowired
    private RecommendationRepository recommendationRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Autowired
    private AcademicPerformanceService academicPerformanceService;

    @Autowired
    private PredictionService predictionService;

    @Override
    public AdminDashboardDTO getAdminDashboard() {
        AdminDashboardDTO dto = new AdminDashboardDTO();

        long totalStudents = studentRepository.count();
        dto.setTotalStudents(totalStudents);

        Role facultyRole = roleRepository.findByName(RoleType.FACULTY).orElse(null);
        long totalFaculty = facultyRole != null ? userRepository.countByRoleId(facultyRole.getId()) : 0;
        dto.setTotalFaculty(totalFaculty);

        dto.setTotalDepartments(departmentRepository.count());
        dto.setTotalCourses(courseRepository.count());

        // Compute Risk Distribution across latest prediction of each student
        // Batch: one query returns the latest prediction per student (no N+1).
        List<Student> allStudents = studentRepository.findAll();
        Map<Long, MLPrediction> latestPredByStudent = latestPredictionPerStudent();

        long lowCount = 0;
        long medCount = 0;
        long highCount = 0;
        long unassessedCount = 0;

        List<HighRiskStudentDTO> highRiskList = new ArrayList<>();

        for (Student s : allStudents) {
            MLPrediction p = latestPredByStudent.get(s.getId());
            if (p != null) {
                if (p.getRiskCategory() == RiskCategory.LOW) lowCount++;
                else if (p.getRiskCategory() == RiskCategory.MEDIUM) medCount++;
                else if (p.getRiskCategory() == RiskCategory.HIGH) {
                    highCount++;
                    highRiskList.add(buildHighRiskDTO(s, p));
                }
            } else {
                unassessedCount++;
            }
        }

        dto.setRiskDistribution(new RiskDistributionDTO(lowCount, medCount, highCount, unassessedCount, totalStudents));
        dto.setHighRiskAlerts(highRiskList);

        // Prediction Stats
        long totalPredictions = predictionRepository.count();
        long highRiskPreds = predictionRepository.countByRiskCategory(RiskCategory.HIGH);
        dto.setTotalPredictionsCount(totalPredictions);
        dto.setHighRiskPredictionsCount(highRiskPreds);

        List<MLPrediction> recentPredictions = predictionRepository.findAllByOrderByPredictionDateDesc();
        if (!recentPredictions.isEmpty()) {
            double avgProb = recentPredictions.stream()
                    .mapToDouble(p -> p.getDropoutProbability() != null ? p.getDropoutProbability().doubleValue() : 0.0)
                    .average().orElse(0.0);
            dto.setAverageDropoutProbability(Math.round(avgProb * 1000.0) / 10.0);
        } else {
            dto.setAverageDropoutProbability(0.0);
        }

        // Institutional Academic Overview
        List<AttendanceRecord> allAttendance = attendanceRecordRepository.findAll();
        if (!allAttendance.isEmpty()) {
            double avgAtt = allAttendance.stream()
                    .mapToDouble(a -> a.getAttendancePercentage() != null ? a.getAttendancePercentage().doubleValue() : 0.0)
                    .average().orElse(0.0);
            dto.setInstitutionalAverageAttendance(Math.round(avgAtt * 100.0) / 100.0);
        } else {
            dto.setInstitutionalAverageAttendance(0.0);
        }

        List<SemesterResult> allResults = semesterResultRepository.findAll();
        if (!allResults.isEmpty()) {
            double avgCgpa = allResults.stream()
                    .mapToDouble(r -> r.getCgpa() != null ? r.getCgpa().doubleValue() : 0.0)
                    .average().orElse(0.0);
            dto.setInstitutionalAverageCgpa(Math.round(avgCgpa * 100.0) / 100.0);
        } else {
            dto.setInstitutionalAverageCgpa(0.0);
        }

        dto.setTotalActiveBacklogs(backlogRecordRepository.countByBacklogStatus(BacklogStatus.PENDING));
        dto.setTotalClearedBacklogs(backlogRecordRepository.countByBacklogStatus(BacklogStatus.CLEARED));

        // Interventions
        dto.setTotalInterventions(interventionRepository.count());
        dto.setScheduledInterventions(interventionRepository.countByStatus(InterventionStatus.SCHEDULED));
        dto.setInProgressInterventions(interventionRepository.countByStatus(InterventionStatus.IN_PROGRESS));
        dto.setCompletedInterventions(interventionRepository.countByStatus(InterventionStatus.COMPLETED));

        // Department-wise Stats
        List<Department> departments = departmentRepository.findAll();
        List<DepartmentStatDTO> deptStats = new ArrayList<>();
        for (Department d : departments) {
            DepartmentStatDTO ds = new DepartmentStatDTO();
            ds.setDepartmentId(d.getId());
            ds.setDepartmentCode(d.getCode());
            ds.setDepartmentName(d.getName());

            List<Student> deptStudents = studentRepository.findByDepartmentId(d.getId());
            ds.setTotalStudents(deptStudents.size());

            long dLow = 0, dMed = 0, dHigh = 0;
            for (Student dsStudent : deptStudents) {
                Optional<MLPrediction> pOpt = predictionRepository.findFirstByStudentIdOrderByPredictionDateDesc(dsStudent.getId());
                if (pOpt.isPresent()) {
                    RiskCategory rc = pOpt.get().getRiskCategory();
                    if (rc == RiskCategory.LOW) dLow++;
                    else if (rc == RiskCategory.MEDIUM) dMed++;
                    else if (rc == RiskCategory.HIGH) dHigh++;
                }
            }
            ds.setLowRiskCount(dLow);
            ds.setMediumRiskCount(dMed);
            ds.setHighRiskCount(dHigh);
            deptStats.add(ds);
        }
        dto.setDepartmentStats(deptStats);

        // Recent Audit Activities (Top 8)
        List<AuditLog> auditLogs = auditLogRepository.findTop100ByOrderByTimestampDesc();
        List<Map<String, Object>> activities = new ArrayList<>();
        int count = 0;
        for (AuditLog al : auditLogs) {
            if (count++ >= 8) break;
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", al.getId());
            map.put("action", al.getAction());
            map.put("entityName", al.getEntityName());
            map.put("details", al.getDetails());
            map.put("timestamp", al.getTimestamp());
            String username = "System";
            try {
                if (al.getUser() != null) {
                    username = al.getUser().getUsername();
                }
            } catch (javax.persistence.EntityNotFoundException e) {
                username = "Unknown";
            }
            map.put("username", username);
            activities.add(map);
        }
        dto.setRecentActivities(activities);

        return dto;
    }

    @Override
    public FacultyDashboardDTO getFacultyDashboard(Long facultyUserId) {
        return getFacultyDashboard(facultyUserId, null);
    }

    @Override
    public FacultyDashboardDTO getFacultyDashboard(Long facultyUserId, Long divisionId) {
        FacultyDashboardDTO dto = new FacultyDashboardDTO();

        User faculty = userRepository.findById(facultyUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", facultyUserId));

        dto.setFacultyName(faculty.getFullName());
        dto.setFacultyUsername(faculty.getUsername());

        List<FacultySubjectAssignment> subjectAssignments = facultySubjectAssignmentRepository.findByFacultyId(facultyUserId);
        List<Map<String, Object>> myTeachingSubjects = new ArrayList<>();
        List<Map<String, Object>> assignedClassesList = new ArrayList<>();
        List<Long> allAssignedDivisionIds = new ArrayList<>();
        Map<Long, Map<String, Object>> distinctDivisionsMap = new LinkedHashMap<>();

        for (FacultySubjectAssignment fsa : subjectAssignments) {
            Map<String, Object> subMap = new LinkedHashMap<>();
            subMap.put("assignmentId", fsa.getId());
            if (fsa.getCourse() != null) {
                subMap.put("courseId", fsa.getCourse().getId());
                subMap.put("courseName", fsa.getCourse().getCourseName());
                subMap.put("courseCode", fsa.getCourse().getCourseCode());
            }
            if (fsa.getDepartment() != null) {
                subMap.put("departmentId", fsa.getDepartment().getId());
                subMap.put("departmentCode", fsa.getDepartment().getCode());
                subMap.put("departmentName", fsa.getDepartment().getName());
            }
            if (fsa.getDivision() != null) {
                Long divId = fsa.getDivision().getId();
                subMap.put("divisionId", divId);
                subMap.put("divisionName", fsa.getDivision().getDivisionName());
                long cnt = studentRepository.countByDivisionId(divId);
                subMap.put("studentCount", cnt);

                if (!allAssignedDivisionIds.contains(divId)) {
                    allAssignedDivisionIds.add(divId);
                }

                if (!distinctDivisionsMap.containsKey(divId)) {
                    Map<String, Object> divClassMap = new LinkedHashMap<>();
                    divClassMap.put("divisionId", divId);
                    divClassMap.put("divisionName", fsa.getDivision().getDivisionName());
                    divClassMap.put("studentCount", cnt);
                    if (fsa.getDepartment() != null) {
                        divClassMap.put("departmentId", fsa.getDepartment().getId());
                        divClassMap.put("departmentCode", fsa.getDepartment().getCode());
                        divClassMap.put("departmentName", fsa.getDepartment().getName());
                    }
                    if (fsa.getCourse() != null) {
                        divClassMap.put("courseId", fsa.getCourse().getId());
                        divClassMap.put("courseName", fsa.getCourse().getCourseName());
                    }
                    distinctDivisionsMap.put(divId, divClassMap);
                }
            }
            if (fsa.getSemester() != null) {
                subMap.put("semesterId", fsa.getSemester().getId());
                subMap.put("semesterNumber", fsa.getSemester().getSemesterNumber());
            }
            if (fsa.getSubject() != null) {
                subMap.put("subjectId", fsa.getSubject().getId());
                subMap.put("subjectCode", fsa.getSubject().getSubjectCode());
                subMap.put("subjectName", fsa.getSubject().getSubjectName());
                subMap.put("credits", fsa.getSubject().getCredits());

                if (fsa.getDivision() != null) {
                    Optional<ClassroomAttendanceSession> activeOpt = classroomSessionRepository
                            .findFirstByDivisionIdAndSubjectIdAndStatusAndEndTimeAfterOrderByStartTimeDesc(
                                    fsa.getDivision().getId(), fsa.getSubject().getId(), SessionStatus.ACTIVE, LocalDateTime.now());
                    subMap.put("hasActiveSession", activeOpt.isPresent());
                    activeOpt.ifPresent(s -> {
                        subMap.put("activeSessionId", s.getId());
                        subMap.put("activeSessionCode", s.getSessionCode());
                        subMap.put("activeSessionMethod", s.getAttendanceMethod().name());
                    });
                }
            }
            subMap.put("academicYear", fsa.getAcademicYear());
            myTeachingSubjects.add(subMap);
        }

        if (!subjectAssignments.isEmpty()) {
            dto.setFacultyIdNumber(subjectAssignments.get(0).getFacultyIdNumber());
            assignedClassesList.addAll(distinctDivisionsMap.values());
        } else {
            List<FacultyAssignment> assignments = facultyAssignmentRepository.findByFacultyId(facultyUserId);
            for (FacultyAssignment fa : assignments) {
                Map<String, Object> map = new HashMap<>();
                map.put("assignmentId", fa.getId());
                map.put("facultyIdNumber", fa.getFacultyIdNumber());
                map.put("designation", fa.getDesignation());
                if (fa.getDepartment() != null) {
                    map.put("departmentId", fa.getDepartment().getId());
                    map.put("departmentCode", fa.getDepartment().getCode());
                    map.put("departmentName", fa.getDepartment().getName());
                }
                if (fa.getCourse() != null) {
                    map.put("courseId", fa.getCourse().getId());
                    map.put("courseName", fa.getCourse().getCourseName());
                }
                if (fa.getDivision() != null) {
                    Long divId = fa.getDivision().getId();
                    map.put("divisionId", divId);
                    map.put("divisionName", fa.getDivision().getDivisionName());
                    allAssignedDivisionIds.add(divId);
                    long cnt = studentRepository.countByDivisionId(divId);
                    map.put("studentCount", cnt);
                }
                assignedClassesList.add(map);
            }
            if (!assignments.isEmpty()) {
                dto.setFacultyIdNumber(assignments.get(0).getFacultyIdNumber());
            }
        }

        dto.setAssignedClasses(assignedClassesList);
        dto.setMyTeachingSubjects(myTeachingSubjects);

        List<Student> cohortStudents;
        if (divisionId != null) {
            if (!allAssignedDivisionIds.contains(divisionId)) {
                throw new com.edps.exception.UnauthorizedAccessException("Forbidden: Requested class/division is not among your teaching assignments.");
            }
            FacultySubjectAssignment chosen = subjectAssignments.stream()
                    .filter(fsa -> fsa.getDivision() != null && fsa.getDivision().getId().equals(divisionId))
                    .findFirst().orElse(null);
            if (chosen != null) {
                if (chosen.getDepartment() != null) dto.setDepartmentName(chosen.getDepartment().getName());
                if (chosen.getCourse() != null) dto.setAssignedCourse(chosen.getCourse().getCourseName());
                if (chosen.getDivision() != null) {
                    dto.setAssignedDivision(chosen.getDivision().getDivisionName());
                    dto.setSelectedDivisionId(chosen.getDivision().getId());
                    dto.setSelectedDivisionName(chosen.getDivision().getDivisionName());
                }
            }
            cohortStudents = studentRepository.findByDivisionId(divisionId);
        } else if (!allAssignedDivisionIds.isEmpty()) {
            if (!subjectAssignments.isEmpty()) {
                dto.setDepartmentName(subjectAssignments.stream()
                        .map(a -> a.getDepartment() != null ? a.getDepartment().getName() : "")
                        .filter(s -> !s.isEmpty()).distinct().collect(Collectors.joining(", ")));
                dto.setAssignedCourse(subjectAssignments.stream()
                        .map(a -> a.getCourse() != null ? a.getCourse().getCourseName() : "")
                        .filter(s -> !s.isEmpty()).distinct().collect(Collectors.joining(", ")));
                dto.setAssignedDivision(subjectAssignments.stream()
                        .map(a -> a.getDivision() != null ? a.getDivision().getDivisionName() : "")
                        .filter(s -> !s.isEmpty()).distinct().collect(Collectors.joining(" & ")));
            }
            dto.setSelectedDivisionId(null);
            dto.setSelectedDivisionName("All Assigned Classes (" + (dto.getAssignedDivision() != null ? dto.getAssignedDivision() : "") + ")");
            cohortStudents = studentRepository.findAll().stream()
                    .filter(s -> s.getDivision() != null && allAssignedDivisionIds.contains(s.getDivision().getId()))
                    .collect(Collectors.toList());
        } else {
            cohortStudents = Collections.emptyList();
            dto.setDepartmentName("No Assigned Department");
            dto.setAssignedCourse("No Assigned Course");
            dto.setAssignedDivision("No Assigned Division");
            dto.setSelectedDivisionName("No Assigned Classes");
        }
        long totalCohort = (long) cohortStudents.size();
        dto.setTotalCohortStudents(totalCohort);

        long lowCount = 0, medCount = 0, highCount = 0, unassessedCount = 0;
        List<HighRiskStudentDTO> highRiskList = new ArrayList<>();

        // Batch: single query returns the latest prediction per student (no N+1).
        Map<Long, MLPrediction> latestByStudent = latestPredictionPerStudent();

        for (Student s : cohortStudents) {
            MLPrediction p = latestByStudent.get(s.getId());
            if (p != null) {
                if (p.getRiskCategory() == RiskCategory.LOW) lowCount++;
                else if (p.getRiskCategory() == RiskCategory.MEDIUM) medCount++;
                else if (p.getRiskCategory() == RiskCategory.HIGH) {
                    highCount++;
                    highRiskList.add(buildHighRiskDTO(s, p));
                }
            } else {
                unassessedCount++;
            }
        }

        dto.setRiskDistribution(new RiskDistributionDTO(lowCount, medCount, highCount, unassessedCount, totalCohort));
        dto.setHighRiskAlerts(highRiskList);

        // Attendance Health Analysis scoped to cohort
        Set<Long> cohortStudentIds = cohortStudents.stream().map(Student::getId).collect(Collectors.toSet());
        List<AttendanceRecord> attendanceList = attendanceRecordRepository.findAll().stream()
                .filter(a -> a.getStudent() != null && cohortStudentIds.contains(a.getStudent().getId()))
                .collect(Collectors.toList());
        long good = 0, warning = 0, critical = 0;
        double totalAttSum = 0;
        int attEntries = 0;

        for (AttendanceRecord a : attendanceList) {
            if (a.getAttendancePercentage() != null) {
                double pct = a.getAttendancePercentage().doubleValue();
                totalAttSum += pct;
                attEntries++;
                if (pct >= 75.0) good++;
                else if (pct >= 60.0) warning++;
                else critical++;
            }
        }
        dto.setGoodAttendanceCount(good);
        dto.setWarningAttendanceCount(warning);
        dto.setCriticalAttendanceCount(critical);
        dto.setCohortAverageAttendance(attEntries > 0 ? Math.round((totalAttSum / attEntries) * 10.0) / 10.0 : 0.0);

        // Academic Performance Breakdown scoped to cohort
        List<SemesterResult> semesterResults = semesterResultRepository.findAll().stream()
                .filter(sr -> sr.getStudent() != null && cohortStudentIds.contains(sr.getStudent().getId()))
                .collect(Collectors.toList());
        double cgpaSum = 0;
        int cgpaEntries = 0;
        for (SemesterResult sr : semesterResults) {
            if (sr.getCgpa() != null) {
                cgpaSum += sr.getCgpa().doubleValue();
                cgpaEntries++;
            }
        }
        dto.setCohortAverageCgpa(cgpaEntries > 0 ? Math.round((cgpaSum / cgpaEntries) * 100.0) / 100.0 : 0.0);

        List<AcademicAssessment> assessments = assessmentRepository.findAll().stream()
                .filter(aa -> aa.getStudent() != null && cohortStudentIds.contains(aa.getStudent().getId()))
                .collect(Collectors.toList());
        double internalSum = 0;
        int internalEntries = 0;
        long pendingAssignments = 0;

        for (AcademicAssessment aa : assessments) {
            if (aa.getMaxMarks() != null && aa.getMaxMarks().compareTo(BigDecimal.ZERO) > 0 && aa.getObtainedMarks() != null) {
                double pct = (aa.getObtainedMarks().doubleValue() / aa.getMaxMarks().doubleValue()) * 100.0;
                internalSum += pct;
                internalEntries++;
            }
            if (aa.getAssessmentType() != null && aa.getAssessmentType().name().equals("ASSIGNMENT")) {
                if (aa.getSubmissionStatus() != null && !aa.getSubmissionStatus().name().equals("SUBMITTED")) {
                    pendingAssignments++;
                }
            }
        }
        dto.setCohortAverageInternalMarks(internalEntries > 0 ? Math.round((internalSum / internalEntries) * 10.0) / 10.0 : 0.0);
        dto.setTotalPendingAssignments(pendingAssignments);
        dto.setTotalActiveBacklogs(backlogRecordRepository.countByBacklogStatus(BacklogStatus.PENDING));

        // Faculty Intervention Workload
        dto.setTotalInterventions(interventionRepository.countByFacultyId(facultyUserId));
        dto.setScheduledInterventions(interventionRepository.countByFacultyIdAndStatus(facultyUserId, InterventionStatus.SCHEDULED));
        dto.setInProgressInterventions(interventionRepository.countByFacultyIdAndStatus(facultyUserId, InterventionStatus.IN_PROGRESS));
        dto.setFollowUpRequiredInterventions(interventionRepository.countByFacultyIdAndStatus(facultyUserId, InterventionStatus.FOLLOW_UP_REQUIRED));
        dto.setCompletedInterventions(interventionRepository.countByFacultyIdAndStatus(facultyUserId, InterventionStatus.COMPLETED));

        // Recent Activities for Faculty
        List<AuditLog> auditLogs = auditLogRepository.findTop100ByOrderByTimestampDesc();
        List<Map<String, Object>> activities = new ArrayList<>();
        int count = 0;
        for (AuditLog al : auditLogs) {
            if (count++ >= 6) break;
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("action", al.getAction());
            map.put("details", al.getDetails());
            map.put("timestamp", al.getTimestamp());
            activities.add(map);
        }
        dto.setRecentActivities(activities);

        return dto;
    }

    @Override
    public StudentDashboardDTO getStudentDashboard(Long studentUserId) {
        StudentDashboardDTO dto = new StudentDashboardDTO();

        Student student = studentRepository.findByUserId(studentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found for user ID: " + studentUserId));

        dto.setStudentId(student.getId());
        dto.setStudentName(student.getFullName());
        dto.setEnrollmentNumber(student.getEnrollmentNumber());
        dto.setRollNumber(student.getRollNumber());
        dto.setDepartmentName(student.getDepartment() != null ? student.getDepartment().getName() : "Department");
        dto.setCourseName(student.getCourse() != null ? student.getCourse().getCourseName() : "B.Tech");
        dto.setSemesterNumber(student.getSemester() != null ? student.getSemester().getSemesterNumber() : 1);
        dto.setDivisionName(student.getDivision() != null ? student.getDivision().getDivisionName() : "A");

        // Real-time Academic Progress
        AcademicProgressDTO progress = academicPerformanceService.getAcademicProgress(student.getId());
        dto.setAcademicProgress(progress);

        // Real-time Latest ML Prediction
        try {
            PredictionResponseDTO pred = predictionService.getLatestPrediction(student.getId());
            dto.setLatestPrediction(pred);
        } catch (Exception e) {
            dto.setLatestPrediction(null);
        }

        // Semester Performance Trend
        List<SemesterResult> semResults = semesterResultRepository.findByStudentId(student.getId());
        semResults.sort(Comparator.comparing(sr -> sr.getSemester() != null ? sr.getSemester().getSemesterNumber() : 0));
        List<SemesterTrendDTO> trends = new ArrayList<>();
        for (SemesterResult sr : semResults) {
            int semNum = sr.getSemester() != null ? sr.getSemester().getSemesterNumber() : 0;
            int credits = sr.getTotalCreditsEarned() != null ? sr.getTotalCreditsEarned() : 0;
            trends.add(new SemesterTrendDTO(
                    semNum,
                    sr.getSgpa() != null ? sr.getSgpa().doubleValue() : 0.0,
                    sr.getCgpa() != null ? sr.getCgpa().doubleValue() : 0.0,
                    credits,
                    credits
            ));
        }
        dto.setSemesterTrends(trends);

        // Counters
        dto.setActiveRecommendationsCount(recommendationRepository.countByStudentIdAndStatus(student.getId(), "ACTIVE"));
        dto.setScheduledInterventionsCount(interventionRepository.countByStudentId(student.getId()));
        dto.setUnreadNotificationsCount(notificationRepository.countByRecipientIdAndIsReadFalse(studentUserId));

        return dto;
    }

    /**
     * Returns the latest MLPrediction for every student in a single batch query,
     * keyed by student id. Replaces the per-student N+1 prediction lookups that
     * were previously issued inside the dashboard loops.
     */
    private Map<Long, MLPrediction> latestPredictionPerStudent() {
        Map<Long, MLPrediction> byStudent = new HashMap<>();
        for (MLPrediction p : predictionRepository.findLatestPredictionPerStudent()) {
            if (p.getStudent() != null) {
                byStudent.put(p.getStudent().getId(), p);
            }
        }
        return byStudent;
    }

    private HighRiskStudentDTO buildHighRiskDTO(Student s, MLPrediction p) {
        HighRiskStudentDTO dto = new HighRiskStudentDTO();
        dto.setStudentId(s.getId());
        dto.setStudentName(s.getFullName());
        dto.setEnrollmentNumber(s.getEnrollmentNumber());
        String roll = (s.getRollNumber() != null && !s.getRollNumber().trim().isEmpty()) ? s.getRollNumber() : s.getEnrollmentNumber();
        dto.setRollNumber(roll != null ? roll : "—");
        dto.setDepartmentCode(s.getDepartment() != null ? s.getDepartment().getCode() : "Dept");
        dto.setSemesterNumber(s.getCurrentSemester() != null ? s.getCurrentSemester().getSemesterNumber() : (s.getSemester() != null ? s.getSemester().getSemesterNumber() : 0));
        dto.setDivisionName(s.getDivision() != null ? s.getDivision().getDivisionName() : "A");

        double prob = p.getDropoutProbability() != null ? p.getDropoutProbability().doubleValue() : 0.0;
        dto.setDropoutProbability(prob);

        dto.setLatestPredictionId(p.getId());
        dto.setAssessedDate(p.getPredictionDate());

        AcademicProgressDTO prog = academicPerformanceService.getAcademicProgress(s.getId());
        dto.setAttendancePercentage(prog.getOverallAttendancePercentage() != null ? prog.getOverallAttendancePercentage().doubleValue() : 0.0);
        dto.setCurrentCgpa(prog.getCurrentCgpa() != null ? prog.getCurrentCgpa().doubleValue() : 0.0);
        dto.setActiveBacklogs(prog.getActiveBacklogsCount() != null ? prog.getActiveBacklogsCount() : 0);
        dto.setActiveInterventionsCount(interventionRepository.countByStudentId(s.getId()));

        return dto;
    }
}
