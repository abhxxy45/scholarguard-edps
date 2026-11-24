package com.edps.service.impl;

import com.edps.dto.academic.AcademicProgressDTO;
import com.edps.dto.report.ReportPreviewDTO;
import com.edps.dto.report.ReportRequestDTO;
import com.edps.dto.report.ReportSummaryCardDTO;
import com.edps.entity.*;
import com.edps.entity.enums.ReportType;
import com.edps.exception.ResourceNotFoundException;
import com.edps.repository.*;
import com.edps.service.AcademicPerformanceService;
import com.edps.service.PdfReportGeneratorService;
import com.edps.service.ReportService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReportServiceImpl implements ReportService {

    private static final Logger logger = LoggerFactory.getLogger(ReportServiceImpl.class);

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private AttendanceRecordRepository attendanceRecordRepository;

    @Autowired
    private AcademicAssessmentRepository assessmentRepository;

    @Autowired
    private SemesterResultRepository semesterResultRepository;

    @Autowired
    private BacklogRecordRepository backlogRecordRepository;

    @Autowired
    private MLPredictionRepository predictionRepository;

    @Autowired
    private InterventionRepository interventionRepository;

    @Autowired
    private AcademicPerformanceService academicPerformanceService;

    @Autowired
    private PdfReportGeneratorService pdfReportGeneratorService;

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Autowired
    private com.edps.repository.FacultyAssignmentRepository facultyAssignmentRepository;

    @Override
    public List<Map<String, Object>> getAvailableReportTypes(User currentUser) {
        String role = currentUser.getRole().getName().name();
        List<Map<String, Object>> list = new ArrayList<>();

        if ("STUDENT".equals(role)) {
            list.add(createTypeMeta(ReportType.STUDENT_PERFORMANCE, "Student Performance Report", "Your comprehensive academic scorecard, tests, attendance, and semester results."));
            list.add(createTypeMeta(ReportType.STUDENT_RISK_PREDICTION, "Risk Prediction & Factors Report", "Your machine learning early dropout risk classification and key evaluation factors."));
            list.add(createTypeMeta(ReportType.ATTENDANCE_REPORT, "Subject Attendance Report", "Detailed subject-wise lecture attendance compliance and status."));
        } else {
            // ADMIN & FACULTY
            list.add(createTypeMeta(ReportType.STUDENT_PERFORMANCE, "Student Performance Report", "Detailed academic progression, marks, SGPA, CGPA, and backlog history for any student."));
            list.add(createTypeMeta(ReportType.STUDENT_RISK_PREDICTION, "Student Risk Prediction Report", "Predictive ML classification, dropout probability, and contributing risk factors."));
            list.add(createTypeMeta(ReportType.ATTENDANCE_REPORT, "Attendance Health Report", "Institutional or departmental lecture attendance compliance and shortage rosters."));
            list.add(createTypeMeta(ReportType.DEPARTMENT_REPORT, "Department Academic & Risk Report", "Departmental enrollment census, risk distributions, and academic metrics overview."));
            list.add(createTypeMeta(ReportType.PREDICTION_SUMMARY, "ML Prediction Summary Report", "Institutional predictive model analytics, high-risk student rosters, and feature breakdowns."));
            list.add(createTypeMeta(ReportType.INTERVENTION_REPORT, "Intervention & Mentoring Report", "Mentoring cases, counseling records, remediation plans, and student improvement outcomes."));
        }

        return list;
    }

    private Map<String, Object> createTypeMeta(ReportType type, String title, String desc) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("type", type.name());
        map.put("title", title);
        map.put("description", desc);
        return map;
    }

    @Override
    @Transactional(readOnly = true)
    public ReportPreviewDTO generateReportPreview(ReportRequestDTO request, User currentUser) {
        validateReportAccess(request, currentUser);

        ReportType type = request.getReportType();
        if (type == null) {
            type = ReportType.STUDENT_PERFORMANCE;
        }

        switch (type) {
            case STUDENT_PERFORMANCE:
                return compileStudentPerformanceReport(request, currentUser);
            case STUDENT_RISK_PREDICTION:
                return compileStudentRiskPredictionReport(request, currentUser);
            case ATTENDANCE_REPORT:
                return compileAttendanceReport(request, currentUser);
            case DEPARTMENT_REPORT:
                return compileDepartmentReport(request, currentUser);
            case PREDICTION_SUMMARY:
                return compilePredictionSummaryReport(request, currentUser);
            case INTERVENTION_REPORT:
                return compileInterventionReport(request, currentUser);
            default:
                throw new IllegalArgumentException("Unsupported report type: " + type);
        }
    }

    @Override
    @Transactional
    public byte[] generateReportPdf(ReportRequestDTO request, User currentUser) {
        ReportPreviewDTO preview = generateReportPreview(request, currentUser);

        // Record Audit Log for report generation
        try {
            AuditLog auditLog = new AuditLog();
            auditLog.setUser(currentUser);
            auditLog.setAction("REPORT_GENERATED");
            auditLog.setEntityName("Report");
            auditLog.setEntityId(preview.getReportType().name());
            auditLog.setDetails("Exported PDF for " + preview.getTitle() + " by " + currentUser.getUsername());
            auditLogRepository.save(auditLog);
        } catch (Exception e) {
            logger.warn("Could not save audit log for report generation: {}", e.getMessage());
        }

        return pdfReportGeneratorService.generatePdf(preview);
    }

    private void validateReportAccess(ReportRequestDTO request, User currentUser) {
        String role = currentUser.getRole().getName().name();

        if ("STUDENT".equals(role)) {
            Student student = studentRepository.findByUserId(currentUser.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Student profile not found for user"));

            // If a student explicitly asks for another student's record, deny access
            if (request.getStudentId() != null && !request.getStudentId().equals(student.getId())) {
                throw new AccessDeniedException("Access denied: You are not authorized to access another student's report.");
            }

            // Force student ID to self
            request.setStudentId(student.getId());

            // Disallow institutional/admin reports
            ReportType type = request.getReportType();
            if (type == ReportType.DEPARTMENT_REPORT || type == ReportType.PREDICTION_SUMMARY || type == ReportType.INTERVENTION_REPORT) {
                throw new AccessDeniedException("Students are not authorized to access departmental, institutional, or intervention reports.");
            }
        } else if ("FACULTY".equals(role)) {
            List<com.edps.entity.FacultyAssignment> assignments = facultyAssignmentRepository.findByFacultyId(currentUser.getId());
            if (assignments.isEmpty()) {
                throw new AccessDeniedException("Access denied: No assigned classes found for your faculty account.");
            }
            List<Long> allowedDivIds = assignments.stream().map(a -> a.getDivision().getId()).collect(Collectors.toList());
            if (request.getStudentId() != null) {
                Student s = studentRepository.findById(request.getStudentId())
                        .orElseThrow(() -> new ResourceNotFoundException("Student", "id", request.getStudentId()));
                if (s.getDivision() == null || !allowedDivIds.contains(s.getDivision().getId())) {
                    throw new AccessDeniedException("Faculty access violation: You are strictly restricted to students in your assigned classes.");
                }
            }
            if (request.getDepartmentId() != null) {
                List<Long> allowedDeptIds = assignments.stream().map(a -> a.getDepartment().getId()).collect(Collectors.toList());
                if (!allowedDeptIds.contains(request.getDepartmentId())) {
                    throw new AccessDeniedException("Faculty access violation: Department is outside your teaching assignments.");
                }
            }
            if (request.getDivisionId() != null) {
                if (!allowedDivIds.contains(request.getDivisionId())) {
                    throw new AccessDeniedException("Faculty access violation: Division is outside your teaching assignments.");
                }
            }
        }
    }

    private Student resolveTargetStudent(Long studentId, User currentUser) {
        if (studentId != null) {
            return studentRepository.findById(studentId)
                    .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID: " + studentId));
        }

        String role = currentUser.getRole().getName().name();
        if ("STUDENT".equals(role)) {
            return studentRepository.findByUserId(currentUser.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Student profile not found for user"));
        }

        if ("FACULTY".equals(role)) {
            List<com.edps.entity.FacultyAssignment> assignments = facultyAssignmentRepository.findByFacultyId(currentUser.getId());
            if (!assignments.isEmpty()) {
                List<Long> allowedDivIds = assignments.stream().map(a -> a.getDivision().getId()).collect(Collectors.toList());
                List<Student> facultyStudents = studentRepository.findAll().stream()
                        .filter(s -> s.getDivision() != null && allowedDivIds.contains(s.getDivision().getId()))
                        .collect(Collectors.toList());
                if (!facultyStudents.isEmpty()) {
                    return facultyStudents.get(0);
                }
            }
        }

        // Default to first student in database for preview if none specified
        List<Student> all = studentRepository.findAll();
        if (!all.isEmpty()) {
            return all.get(0);
        }

        throw new ResourceNotFoundException("No student records available in the institution.");
    }

    // ==========================================
    // 1. STUDENT PERFORMANCE REPORT
    // ==========================================
    private ReportPreviewDTO compileStudentPerformanceReport(ReportRequestDTO request, User currentUser) {
        Student student = resolveTargetStudent(request.getStudentId(), currentUser);
        AcademicProgressDTO progress = academicPerformanceService.getAcademicProgress(student.getId());

        ReportPreviewDTO dto = new ReportPreviewDTO();
        dto.setReportType(ReportType.STUDENT_PERFORMANCE);
        dto.setTitle("Student Academic Performance Report");
        dto.setSubtitle("Comprehensive evaluation of attendance, continuous assessments, and degree progression");
        dto.setGeneratedAt(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        dto.setGeneratedBy(currentUser.getFullName() + " (" + currentUser.getUsername() + ")");

        Map<String, String> meta = dto.getMetadata();
        meta.put("Student Name", student.getFullName());
        meta.put("Enrollment / PRN", student.getEnrollmentNumber());
        meta.put("Roll Number", student.getRollNumber());
        meta.put("Department", student.getDepartment() != null ? student.getDepartment().getDepartmentName() : "N/A");
        meta.put("Course / Degree", student.getCourse() != null ? student.getCourse().getCourseName() : "N/A");
        meta.put("Current Semester", "Semester " + (student.getCurrentSemester() != null ? student.getCurrentSemester().getSemesterNumber() : "N/A"));
        meta.put("Division / Batch", student.getDivision() != null ? student.getDivision().getDivisionName() : "A");
        meta.put("Tuition Fee Status", student.getFeeStatus() != null ? student.getFeeStatus().name() : "PAID");

        // KPI Cards
        List<ReportSummaryCardDTO> cards = dto.getSummaryCards();
        cards.add(new ReportSummaryCardDTO("Attendance", progress.getOverallAttendancePercentage() + "%", progress.getAttendanceStatus(), progress.getOverallAttendancePercentage().doubleValue() >= 75.0 ? "SUCCESS" : "DANGER"));
        cards.add(new ReportSummaryCardDTO("Internal Assessment", progress.getAverageInternalMarks() + "%", "Average Marks", progress.getAverageInternalMarks().doubleValue() >= 60.0 ? "SUCCESS" : "WARNING"));
        cards.add(new ReportSummaryCardDTO("Cumulative CGPA", String.valueOf(progress.getCurrentCgpa() != null ? progress.getCurrentCgpa() : "N/A"), "Grade Points", "PRIMARY"));
        cards.add(new ReportSummaryCardDTO("Active Backlogs", String.valueOf(progress.getActiveBacklogsCount()), progress.getActiveBacklogsCount() == 0 ? "All Cleared" : "Needs Remediation", progress.getActiveBacklogsCount() == 0 ? "SUCCESS" : "DANGER"));

        // Table Data: Assessments
        List<AcademicAssessment> assessments = assessmentRepository.findByStudentIdOrderByRecordedAtDesc(student.getId());
        dto.setTableHeaders(Arrays.asList("Assessment Type", "Subject", "Max Marks", "Obtained Marks", "Percentage", "Result"));

        List<List<String>> rows = new ArrayList<>();
        if (assessments.isEmpty()) {
            rows.add(Arrays.asList("No assessments recorded", "-", "-", "-", "-", "-"));
        } else {
            for (AcademicAssessment a : assessments) {
                double pct = a.getMaxMarks().doubleValue() > 0 ? (a.getObtainedMarks().doubleValue() / a.getMaxMarks().doubleValue()) * 100.0 : 0.0;
                rows.add(Arrays.asList(
                        a.getAssessmentType() != null ? a.getAssessmentType().name() : "N/A",
                        a.getSubject() != null ? a.getSubject().getSubjectName() : "General",
                        String.valueOf(a.getMaxMarks()),
                        String.valueOf(a.getObtainedMarks()),
                        String.format("%.1f%%", pct),
                        a.getPassingStatus() != null ? a.getPassingStatus() : (pct >= 40.0 ? "PASS" : "FAIL")
                ));
            }
        }
        dto.setTableRows(rows);

        dto.setRemarks("Academic standing evaluated according to institutional regulations. Overall compliance status: " + progress.getAttendanceStatus() + ". Total earned credits: " + progress.getTotalCreditsEarned() + ".");
        return dto;
    }

    // ==========================================
    // 2. STUDENT RISK PREDICTION REPORT
    // ==========================================
    private ReportPreviewDTO compileStudentRiskPredictionReport(ReportRequestDTO request, User currentUser) {
        Student student = resolveTargetStudent(request.getStudentId(), currentUser);
        Optional<MLPrediction> predOpt = predictionRepository.findFirstByStudentIdOrderByPredictionDateDesc(student.getId());

        ReportPreviewDTO dto = new ReportPreviewDTO();
        dto.setReportType(ReportType.STUDENT_RISK_PREDICTION);
        dto.setTitle("Student Early Dropout Risk Prediction Report");
        dto.setSubtitle("Machine Learning predictive classification, dropout probability, and contributing risk factors");
        dto.setGeneratedAt(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        dto.setGeneratedBy(currentUser.getFullName() + " (" + currentUser.getUsername() + ")");

        Map<String, String> meta = dto.getMetadata();
        meta.put("Student Name", student.getFullName());
        meta.put("Enrollment / PRN", student.getEnrollmentNumber());
        meta.put("Department", student.getDepartment() != null ? student.getDepartment().getDepartmentName() : "N/A");
        meta.put("Current Semester", "Semester " + (student.getCurrentSemester() != null ? student.getCurrentSemester().getSemesterNumber() : "N/A"));

        if (!predOpt.isPresent()) {
            dto.getSummaryCards().add(new ReportSummaryCardDTO("Risk Level", "UNASSESSED", "No prediction evaluated yet", "INFO"));
            dto.setTableHeaders(Arrays.asList("Factor", "Status", "Note"));
            dto.setTableRows(Collections.singletonList(Arrays.asList("ML Inference", "Pending", "Run prediction to generate risk analytics")));
            dto.setRemarks("No machine learning prediction has been evaluated for this student yet. Request a prediction from the Academic Intelligence Console.");
            return dto;
        }

        MLPrediction pred = predOpt.get();
        double probPct = pred.getDropoutProbability().doubleValue() * 100.0;
        String riskLevel = pred.getRiskLevel() != null ? pred.getRiskLevel().name() : "LOW";
        String badge = "HIGH".equals(riskLevel) ? "DANGER" : ("MEDIUM".equals(riskLevel) ? "WARNING" : "SUCCESS");

        meta.put("Prediction Timestamp", pred.getPredictionDate().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")));
        meta.put("Model Pipeline", pred.getModelName() != null ? pred.getModelName() : "K-Nearest Neighbors (KNN)");
        meta.put("Model Version", pred.getModelVersion() != null ? pred.getModelVersion() : "v1.0.0");

        List<ReportSummaryCardDTO> cards = dto.getSummaryCards();
        cards.add(new ReportSummaryCardDTO("Risk Category", riskLevel + " RISK", "Predictive Classification", badge));
        cards.add(new ReportSummaryCardDTO("Dropout Probability", String.format("%.1f%%", probPct), "Model Confidence", badge));
        cards.add(new ReportSummaryCardDTO("Model Name", pred.getModelName() != null ? pred.getModelName() : "KNN Classifier", "Scikit-Learn Ensemble", "PRIMARY"));
        cards.add(new ReportSummaryCardDTO("Evaluation Date", pred.getPredictionDate().format(DateTimeFormatter.ofPattern("yyyy-MM-dd")), "Audit Verified", "INFO"));

        // Table Data: Feature Importances
        dto.setTableHeaders(Arrays.asList("Predictive Factor", "Observed Value", "Severity Level", "Analytical Detail"));
        List<List<String>> rows = new ArrayList<>();

        AcademicProgressDTO prog = academicPerformanceService.getAcademicProgress(student.getId());
        rows.add(Arrays.asList("Lecture Attendance", prog.getOverallAttendancePercentage() + "%", prog.getOverallAttendancePercentage().doubleValue() < 75.0 ? "HIGH RISK" : "SATISFACTORY", "Attendance compliance threshold is 75.0%"));
        rows.add(Arrays.asList("Internal Assessment", prog.getAverageInternalMarks() + "%", prog.getAverageInternalMarks().doubleValue() < 60.0 ? "MODERATE" : "SATISFACTORY", "Mean score across continuous unit tests"));
        rows.add(Arrays.asList("Active Backlogs", String.valueOf(prog.getActiveBacklogsCount()), prog.getActiveBacklogsCount() > 0 ? "HIGH RISK" : "CLEARED", "Uncleared subjects from prior terms"));
        rows.add(Arrays.asList("Fee Compliance", student.getFeeStatus() != null ? student.getFeeStatus().name() : "PAID", "PAID".equals(String.valueOf(student.getFeeStatus())) ? "CLEARED" : "WARNING", "Institutional fee dues balance"));
        rows.add(Arrays.asList("Assignments Completion", prog.getAssignmentCompletionRate() + "%", prog.getAssignmentCompletionRate().doubleValue() < 70.0 ? "WARNING" : "SATISFACTORY", "Tutorial and lab assignments submission rate"));

        dto.setTableRows(rows);
        dto.setRemarks(pred.getExplanation() != null ? pred.getExplanation() : ("Classified as " + riskLevel + " Risk with " + String.format("%.1f%%", probPct) + " probability. Continuous mentoring and remedial coaching advised."));

        return dto;
    }

    // ==========================================
    // 3. ATTENDANCE REPORT
    // ==========================================
    private ReportPreviewDTO compileAttendanceReport(ReportRequestDTO request, User currentUser) {
        Student student = resolveTargetStudent(request.getStudentId(), currentUser);
        List<AttendanceRecord> records = attendanceRecordRepository.findByStudentIdOrderByRecordedAtDesc(student.getId());

        ReportPreviewDTO dto = new ReportPreviewDTO();
        dto.setReportType(ReportType.ATTENDANCE_REPORT);
        dto.setTitle("Student Subject-Wise Attendance Compliance Report");
        dto.setSubtitle("Lecture attendance telemetry, session records, and institutional compliance status");
        dto.setGeneratedAt(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        dto.setGeneratedBy(currentUser.getFullName() + " (" + currentUser.getUsername() + ")");

        Map<String, String> meta = dto.getMetadata();
        meta.put("Student Name", student.getFullName());
        meta.put("Enrollment / PRN", student.getEnrollmentNumber());
        meta.put("Department", student.getDepartment() != null ? student.getDepartment().getDepartmentName() : "N/A");
        meta.put("Current Semester", "Semester " + (student.getCurrentSemester() != null ? student.getCurrentSemester().getSemesterNumber() : "N/A"));

        int totalLectures = records.stream().mapToInt(AttendanceRecord::getTotalLectures).sum();
        int attendedLectures = records.stream().mapToInt(AttendanceRecord::getAttendedLectures).sum();
        double overallPct = totalLectures > 0 ? ((double) attendedLectures / totalLectures) * 100.0 : 0.0;
        String status = overallPct >= 75.0 ? "NORMAL / GOOD" : (overallPct >= 65.0 ? "CRITICAL SHORTAGE" : "BELOW ELIGIBILITY");
        String badge = overallPct >= 75.0 ? "SUCCESS" : (overallPct >= 65.0 ? "WARNING" : "DANGER");

        List<ReportSummaryCardDTO> cards = dto.getSummaryCards();
        cards.add(new ReportSummaryCardDTO("Overall Attendance", String.format("%.1f%%", overallPct), "Institutional Benchmark 75%", badge));
        cards.add(new ReportSummaryCardDTO("Total Lectures", String.valueOf(totalLectures), "Delivered Classes", "PRIMARY"));
        cards.add(new ReportSummaryCardDTO("Attended Lectures", String.valueOf(attendedLectures), "Attended Classes", "SUCCESS"));
        cards.add(new ReportSummaryCardDTO("Compliance Status", status, "Examination Eligibility", badge));

        dto.setTableHeaders(Arrays.asList("Subject / Module", "Total Lectures", "Attended", "Attendance %", "Compliance Status"));
        List<List<String>> rows = new ArrayList<>();
        if (records.isEmpty()) {
            rows.add(Arrays.asList("No attendance records recorded", "-", "-", "-", "-"));
        } else {
            for (AttendanceRecord ar : records) {
                double subPct = ar.getAttendancePercentage() != null ? ar.getAttendancePercentage().doubleValue() : 0.0;
                rows.add(Arrays.asList(
                        ar.getSubject() != null ? ar.getSubject().getSubjectName() : "Course Subject",
                        String.valueOf(ar.getTotalLectures()),
                        String.valueOf(ar.getAttendedLectures()),
                        String.format("%.1f%%", subPct),
                        subPct >= 75.0 ? "Good" : (subPct >= 65.0 ? "Shortage Warning" : "Critical Shortage")
                ));
            }
        }
        dto.setTableRows(rows);
        dto.setRemarks("Attendance below 75% requires formal medical or pastoral justification prior to examination eligibility sanction.");

        return dto;
    }

    // ==========================================
    // 4. DEPARTMENT REPORT
    // ==========================================
    private ReportPreviewDTO compileDepartmentReport(ReportRequestDTO request, User currentUser) {
        Department dept;
        if (request.getDepartmentId() != null) {
            dept = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found with ID: " + request.getDepartmentId()));
        } else {
            List<Department> all = departmentRepository.findAll();
            dept = all.isEmpty() ? null : all.get(0);
        }

        ReportPreviewDTO dto = new ReportPreviewDTO();
        dto.setReportType(ReportType.DEPARTMENT_REPORT);
        dto.setTitle("Department Academic Performance & Risk Distribution Report");
        dto.setSubtitle("Census metrics, ML risk stratification, and academic telemetry overview");
        dto.setGeneratedAt(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        dto.setGeneratedBy(currentUser.getFullName() + " (" + currentUser.getUsername() + ")");

        if (dept == null) {
            dto.setRemarks("No departments registered in the system.");
            return dto;
        }

        Map<String, String> meta = dto.getMetadata();
        meta.put("Department Name", dept.getDepartmentName());
        meta.put("Department Code", dept.getDepartmentCode());

        List<Student> students = studentRepository.findByDepartmentId(dept.getId());
        int totalStudents = students.size();
        long highRiskCount = 0;
        long medRiskCount = 0;
        long lowRiskCount = 0;

        dto.setTableHeaders(Arrays.asList("Enrollment PRN", "Student Name", "Semester", "CGPA", "Attendance %", "Risk Category", "Probability"));
        List<List<String>> rows = new ArrayList<>();

        double sumAtt = 0.0;
        double sumCgpa = 0.0;
        int countWithCgpa = 0;

        for (Student s : students) {
            AcademicProgressDTO prog = academicPerformanceService.getAcademicProgress(s.getId());
            Optional<MLPrediction> predOpt = predictionRepository.findFirstByStudentIdOrderByPredictionDateDesc(s.getId());

            String rLevel = "UNASSESSED";
            String rProb = "N/A";
            if (predOpt.isPresent()) {
                MLPrediction p = predOpt.get();
                rLevel = p.getRiskLevel() != null ? p.getRiskLevel().name() : "LOW";
                rProb = String.format("%.1f%%", p.getDropoutProbability().doubleValue() * 100.0);
                if ("HIGH".equals(rLevel)) highRiskCount++;
                else if ("MEDIUM".equals(rLevel)) medRiskCount++;
                else lowRiskCount++;
            }

            sumAtt += prog.getOverallAttendancePercentage().doubleValue();
            if (prog.getCurrentCgpa() != null) {
                sumCgpa += prog.getCurrentCgpa().doubleValue();
                countWithCgpa++;
            }

            rows.add(Arrays.asList(
                    s.getEnrollmentNumber(),
                    s.getFullName(),
                    "Sem " + (s.getCurrentSemester() != null ? s.getCurrentSemester().getSemesterNumber() : "N/A"),
                    prog.getCurrentCgpa() != null ? String.valueOf(prog.getCurrentCgpa()) : "-",
                    prog.getOverallAttendancePercentage() + "%",
                    rLevel + " Risk",
                    rProb
            ));
        }

        double avgAtt = totalStudents > 0 ? (sumAtt / totalStudents) : 0.0;
        double avgCgpa = countWithCgpa > 0 ? (sumCgpa / countWithCgpa) : 0.0;

        List<ReportSummaryCardDTO> cards = dto.getSummaryCards();
        cards.add(new ReportSummaryCardDTO("Enrolled Students", String.valueOf(totalStudents), "Department Census", "PRIMARY"));
        cards.add(new ReportSummaryCardDTO("High Risk Students", String.valueOf(highRiskCount), "Requires Intervention", highRiskCount > 0 ? "DANGER" : "SUCCESS"));
        cards.add(new ReportSummaryCardDTO("Average Attendance", String.format("%.1f%%", avgAtt), "Cohort Benchmark 75%", avgAtt >= 75.0 ? "SUCCESS" : "WARNING"));
        cards.add(new ReportSummaryCardDTO("Average CGPA", String.format("%.2f", avgCgpa), "Academic Benchmark", "PRIMARY"));

        if (rows.isEmpty()) {
            rows.add(Arrays.asList("No students registered in department", "-", "-", "-", "-", "-", "-"));
        }
        dto.setTableRows(rows);
        dto.setRemarks("Departmental risk distribution indicates " + highRiskCount + " critical cases requiring immediate academic counseling and intervention plans.");

        return dto;
    }

    // ==========================================
    // 5. PREDICTION SUMMARY REPORT
    // ==========================================
    private ReportPreviewDTO compilePredictionSummaryReport(ReportRequestDTO request, User currentUser) {
        List<MLPrediction> predictions = predictionRepository.findAllByOrderByPredictionDateDesc();

        ReportPreviewDTO dto = new ReportPreviewDTO();
        dto.setReportType(ReportType.PREDICTION_SUMMARY);
        dto.setTitle("Institutional Machine Learning Dropout Prediction Summary");
        dto.setSubtitle("Aggregated model inference logs, risk distributions, and identified critical cases");
        dto.setGeneratedAt(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        dto.setGeneratedBy(currentUser.getFullName() + " (" + currentUser.getUsername() + ")");

        long total = predictions.size();
        long highCount = predictions.stream().filter(p -> "HIGH".equals(String.valueOf(p.getRiskLevel()))).count();
        long medCount = predictions.stream().filter(p -> "MEDIUM".equals(String.valueOf(p.getRiskLevel()))).count();
        long lowCount = predictions.stream().filter(p -> "LOW".equals(String.valueOf(p.getRiskLevel()))).count();

        Map<String, String> meta = dto.getMetadata();
        meta.put("Deployed Model", "K-Nearest Neighbors (KNN)");
        meta.put("Model Pipeline Version", "v1.0.0-KNN");
        meta.put("Features Evaluated", "12 Normalized Continuous Features");
        meta.put("Prediction Threshold", "High Risk >= 65.0%");

        List<ReportSummaryCardDTO> cards = dto.getSummaryCards();
        cards.add(new ReportSummaryCardDTO("Total Predictions", String.valueOf(total), "Inference Runs", "PRIMARY"));
        cards.add(new ReportSummaryCardDTO("High Risk Cases", String.valueOf(highCount), "Dropout Probability >= 65%", highCount > 0 ? "DANGER" : "SUCCESS"));
        cards.add(new ReportSummaryCardDTO("Moderate Risk Cases", String.valueOf(medCount), "Dropout Probability 35-65%", "WARNING"));
        cards.add(new ReportSummaryCardDTO("Low Risk Cases", String.valueOf(lowCount), "Dropout Probability < 35%", "SUCCESS"));

        dto.setTableHeaders(Arrays.asList("Student PRN", "Student Name", "Risk Category", "Probability", "Model Version", "Prediction Date"));
        List<List<String>> rows = new ArrayList<>();
        if (predictions.isEmpty()) {
            rows.add(Arrays.asList("No predictive inferences recorded yet", "-", "-", "-", "-", "-"));
        } else {
            for (MLPrediction p : predictions) {
                Student s = p.getStudent();
                rows.add(Arrays.asList(
                        s != null ? s.getEnrollmentNumber() : "PRN N/A",
                        s != null ? s.getFullName() : "Student",
                        (p.getRiskLevel() != null ? p.getRiskLevel().name() : "LOW") + " Risk",
                        String.format("%.1f%%", p.getDropoutProbability().doubleValue() * 100.0),
                        p.getModelVersion() != null ? p.getModelVersion() : "v1.0.0",
                        p.getPredictionDate().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm"))
                ));
            }
        }
        dto.setTableRows(rows);
        dto.setRemarks("All predictive scores are computed via normalized gradient feature extraction across attendance, internal continuous evaluation scores, backlog history, and socioeconomic demographics.");

        return dto;
    }

    // ==========================================
    // 6. INTERVENTION REPORT
    // ==========================================
    private ReportPreviewDTO compileInterventionReport(ReportRequestDTO request, User currentUser) {
        List<Intervention> list;
        if (request.getStudentId() != null) {
            list = interventionRepository.findByStudentIdOrderByScheduledDateDesc(request.getStudentId());
        } else {
            list = interventionRepository.findAllByOrderByScheduledDateDesc();
        }

        ReportPreviewDTO dto = new ReportPreviewDTO();
        dto.setReportType(ReportType.INTERVENTION_REPORT);
        dto.setTitle("Student Intervention & Mentoring Case Report");
        dto.setSubtitle("Registry of scheduled remediation plans, counseling sessions, and observed outcomes");
        dto.setGeneratedAt(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        dto.setGeneratedBy(currentUser.getFullName() + " (" + currentUser.getUsername() + ")");

        long scheduled = list.stream().filter(i -> "SCHEDULED".equals(String.valueOf(i.getStatus()))).count();
        long inProgress = list.stream().filter(i -> "IN_PROGRESS".equals(String.valueOf(i.getStatus()))).count();
        long followUp = list.stream().filter(i -> "FOLLOW_UP_REQUIRED".equals(String.valueOf(i.getStatus()))).count();
        long completed = list.stream().filter(i -> "COMPLETED".equals(String.valueOf(i.getStatus()))).count();

        List<ReportSummaryCardDTO> cards = dto.getSummaryCards();
        cards.add(new ReportSummaryCardDTO("Total Cases", String.valueOf(list.size()), "Intervention Registry", "PRIMARY"));
        cards.add(new ReportSummaryCardDTO("In Progress", String.valueOf(inProgress), "Active Mentoring", "PRIMARY"));
        cards.add(new ReportSummaryCardDTO("Follow-Up Required", String.valueOf(followUp), "Check-in Needed", followUp > 0 ? "WARNING" : "SUCCESS"));
        cards.add(new ReportSummaryCardDTO("Completed", String.valueOf(completed), "Successfully Concluded", "SUCCESS"));

        dto.setTableHeaders(Arrays.asList("Case Title", "Student PRN & Name", "Strategy Type", "Scheduled", "Follow-Up", "Status", "Improvement"));
        List<List<String>> rows = new ArrayList<>();
        if (list.isEmpty()) {
            rows.add(Arrays.asList("No interventions recorded", "-", "-", "-", "-", "-", "-"));
        } else {
            for (Intervention i : list) {
                Student s = i.getStudent();
                rows.add(Arrays.asList(
                        i.getTitle() != null ? i.getTitle() : "Academic Mentoring",
                        s != null ? (s.getEnrollmentNumber() + " - " + s.getFullName()) : "Student N/A",
                        i.getInterventionType() != null ? i.getInterventionType().name() : "MENTORING",
                        i.getScheduledDate() != null ? i.getScheduledDate().toString() : "-",
                        i.getFollowUpDate() != null ? i.getFollowUpDate().toString() : "-",
                        i.getStatus() != null ? i.getStatus().name() : "IN_PROGRESS",
                        i.getImprovementStatus() != null ? i.getImprovementStatus().name() : "PENDING_EVALUATION"
                ));
            }
        }
        dto.setTableRows(rows);
        dto.setRemarks("Mentoring sessions are coordinated under institutional academic governance. Follow-up reviews are scheduled every 14 days for at-risk cohorts.");

        return dto;
    }
}
