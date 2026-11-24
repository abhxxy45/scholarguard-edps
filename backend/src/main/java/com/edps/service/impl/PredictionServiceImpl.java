package com.edps.service.impl;

import com.edps.dto.prediction.PredictionHistoryDTO;
import com.edps.dto.prediction.PredictionResponseDTO;
import com.edps.dto.prediction.StudentMLFeaturesDTO;
import com.edps.entity.*;
import com.edps.entity.enums.*;
import com.edps.exception.ResourceNotFoundException;
import com.edps.repository.*;
import com.edps.service.PredictionService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class PredictionServiceImpl implements PredictionService {

    private static final Logger log = LoggerFactory.getLogger(PredictionServiceImpl.class);

    @Value("${ml.service.url:http://localhost:5001}")
    private String mlServiceUrl;

    @Autowired
    private RestTemplate restTemplate;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private MLPredictionRepository mlPredictionRepository;

    @Autowired
    private AttendanceRecordRepository attendanceRecordRepository;

    @Autowired
    private AcademicAssessmentRepository assessmentRepository;

    @Autowired
    private BacklogRecordRepository backlogRecordRepository;

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Autowired
    private com.edps.service.RecommendationService recommendationService;

    @Autowired
    private com.edps.service.NotificationService notificationService;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public StudentMLFeaturesDTO extractStudentFeatures(Long studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));

        StudentMLFeaturesDTO features = new StudentMLFeaturesDTO();
        features.setStudentId(student.getId());

        // 1. Attendance %: missing records remain null rather than being replaced
        // with an invented default that could distort the prediction.
        BigDecimal avgAttendance = attendanceRecordRepository.findAverageAttendanceByStudentId(studentId);
        features.setAttendancePercentage(avgAttendance != null
                ? avgAttendance.setScale(2, RoundingMode.HALF_UP)
                : null);

        // 2-5. Assessments (Internal, Unit Test, Practical, Assignments)
        List<AcademicAssessment> assessments = assessmentRepository.findByStudentId(studentId);
        features.setInternalAssessmentMarks(calculateAvgMarks(assessments, AssessmentType.INTERNAL_EXAM));
        features.setUnitTestPerformance(calculateAvgMarks(assessments, AssessmentType.UNIT_TEST));
        features.setPracticalMarks(calculateAvgMarks(assessments, AssessmentType.PRACTICAL));

        // Assignment submission rate: no recorded assignments means unknown.
        List<AcademicAssessment> assignments = assessments.stream()
                .filter(a -> a.getAssessmentType() == AssessmentType.ASSIGNMENT)
                .collect(Collectors.toList());
        if (!assignments.isEmpty()) {
            long submitted = assignments.stream()
                    .filter(a -> a.getSubmissionStatus() == SubmissionStatus.SUBMITTED || a.getSubmissionStatus() == SubmissionStatus.LATE)
                    .count();
            features.setAssignmentSubmission(BigDecimal.valueOf(submitted * 100.0 / assignments.size()).setScale(2, RoundingMode.HALF_UP));
        } else {
            features.setAssignmentSubmission(null);
        }

        // 6. Backlogs count: zero is a real observed count, not a fallback.
        long backlogs = backlogRecordRepository.countByStudentIdAndBacklogStatus(studentId, BacklogStatus.PENDING);
        features.setBacklogHistory((int) backlogs);

        // 7. Fee pending status (0: Paid/Waived, 1: Pending/Partial/Overdue)
        if (student.getFeeStatus() != null) {
            int feeStatus = (student.getFeeStatus() == FeeStatus.PENDING
                    || student.getFeeStatus() == FeeStatus.PARTIAL
                    || student.getFeeStatus() == FeeStatus.OVERDUE) ? 1 : 0;
            features.setFeePendingStatus(feeStatus);
        }

        // 8. Family income
        features.setFamilyIncome(student.getFamilyAnnualIncome());

        // 9. 10th %
        features.setTenthPercentage(student.getTenthPercentage());

        // 10. 12th %
        features.setTwelfthPercentage(student.getTwelfthPercentage());

        // 11. Parents education level (ordinal encoding: 0 to 3, null when unstated)
        features.setParentsEducation(encodeParentsEducation(student.getFatherEducation(), student.getMotherEducation()));

        // 12. Distance from college
        features.setDistanceFromCollege(student.getDistanceFromCollegeKm());

        return features;
    }

    @Override
    public PredictionResponseDTO predictDropoutRisk(Long studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));

        StudentMLFeaturesDTO features = extractStudentFeatures(studentId);
        validateRequiredFeatures(features);

        // Call Python ML REST service
        String predictUrl = mlServiceUrl + "/predict";
        log.info("Sending prediction request for student ID {} to Python ML service: {}", studentId, predictUrl);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<StudentMLFeaturesDTO> requestEntity = new HttpEntity<>(features, headers);

        BigDecimal probability;
        RiskCategory category;
        String modelVersion;
        String featureImportanceJson;
        String notes;

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(predictUrl, requestEntity, Map.class);
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                Map<String, Object> body = response.getBody();
                Object probObj = body.get("dropout_probability");
                if (probObj == null) {
                    throw new IllegalStateException("ML service response did not include dropout_probability.");
                }
                probability = new BigDecimal(probObj.toString()).setScale(4, RoundingMode.HALF_UP);

                String riskCatStr = (String) body.get("risk_category");
                category = parseRiskCategory(riskCatStr, probability);

                modelVersion = (String) body.get("model_version");
                if (modelVersion == null || modelVersion.trim().isEmpty()) {
                    throw new IllegalStateException("ML service response did not include model_version.");
                }

                Object featObj = body.get("feature_importance");
                featureImportanceJson = featObj != null ? objectMapper.writeValueAsString(featObj) : null;
                notes = (String) body.getOrDefault("notes", "Automated prediction from EDPS ML engine");
            } else {
                throw new IllegalStateException("Unexpected response from ML service: " + response.getStatusCode());
            }
        } catch (RestClientException e) {
            log.error("Failed to connect to Python ML service at {}: {}", predictUrl, e.getMessage());
            throw new RuntimeException("ML Prediction Service unavailable. Ensure Python service is running on port 5001. Details: " + e.getMessage(), e);
        } catch (IllegalStateException e) {
            throw e;
        } catch (Exception e) {
            log.error("Failed to process ML response from {}: {}", predictUrl, e.getMessage());
            throw new RuntimeException("Failed to process ML prediction response: " + e.getMessage(), e);
        }

        // Persist to MySQL ml_predictions
        MLPrediction prediction = new MLPrediction(
                student, probability, category, modelVersion,
                PredictionStatus.ACTIVE, featureImportanceJson, notes
        );
        MLPrediction saved = mlPredictionRepository.save(prediction);

        // 1. Automatically generate tailored recommendations based on updated telemetry
        try {
            recommendationService.generateRecommendations(studentId, saved.getId());
        } catch (Exception e) {
            log.warn("Could not generate recommendations for student #{}: {}", studentId, e.getMessage());
        }

        // 2. Automatically dispatch deduplicated high risk alert to faculty
        if (category == RiskCategory.HIGH || (probability != null && probability.doubleValue() >= 0.65)) {
            try {
                notificationService.createHighRiskAlert(studentId, saved.getId(), probability != null ? probability.doubleValue() : 0.70);
            } catch (Exception e) {
                log.warn("Could not dispatch high risk alert for student #{}: {}", studentId, e.getMessage());
            }
        }

        // Audit Log entry
        AuditLog auditLog = new AuditLog(
                student.getUser(),
                "ML_PREDICTION_GENERATED",
                "MLPrediction",
                String.valueOf(saved.getId()),
                "127.0.0.1",
                "Generated " + category.name() + " risk score (" + probability + ") for student " + student.getEnrollmentNumber()
        );
        auditLogRepository.save(auditLog);

        return mapToPredictionResponseDTO(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PredictionResponseDTO getLatestPrediction(Long studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));

        MLPrediction latest = mlPredictionRepository.findFirstByStudentIdOrderByPredictionDateDesc(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("MLPrediction", "studentId", studentId));

        return mapToPredictionResponseDTO(latest);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PredictionHistoryDTO> getPredictionHistory(Long studentId) {
        studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));

        return mlPredictionRepository.findByStudentIdOrderByPredictionDateDesc(studentId).stream()
                .map(this::mapToHistoryDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<PredictionHistoryDTO> getAllRecentPredictions() {
        return mlPredictionRepository.findAll().stream()
                .sorted((a, b) -> b.getPredictionDate().compareTo(a.getPredictionDate()))
                .limit(50)
                .map(this::mapToHistoryDTO)
                .collect(Collectors.toList());
    }

    // ==========================================
    // UTILITY METHODS
    // ==========================================

    private void validateRequiredFeatures(StudentMLFeaturesDTO features) {
        List<String> missing = new ArrayList<>();
        if (features.getAttendancePercentage() == null) missing.add("attendance records");
        if (features.getInternalAssessmentMarks() == null) missing.add("internal assessment marks");
        if (features.getUnitTestPerformance() == null) missing.add("unit test marks");
        if (features.getPracticalMarks() == null) missing.add("practical marks");
        if (features.getAssignmentSubmission() == null) missing.add("assignment submission records");
        if (features.getBacklogHistory() == null) missing.add("backlog history");
        if (features.getFeePendingStatus() == null) missing.add("fee status");
        if (features.getFamilyIncome() == null) missing.add("family annual income");
        if (features.getTenthPercentage() == null) missing.add("10th percentage");
        if (features.getTwelfthPercentage() == null) missing.add("12th percentage");
        if (features.getParentsEducation() == null) missing.add("parents education");
        if (features.getDistanceFromCollege() == null) missing.add("distance from college");

        if (!missing.isEmpty()) {
            throw new IllegalStateException(
                    "Cannot generate a real dropout prediction because required student data is missing: "
                            + String.join(", ", missing)
                            + ". Record the missing data instead of using fabricated defaults.");
        }
    }

    private BigDecimal calculateAvgMarks(List<AcademicAssessment> assessments, AssessmentType type) {
        List<AcademicAssessment> filtered = assessments.stream()
                .filter(a -> a.getAssessmentType() == type)
                .collect(Collectors.toList());
        if (filtered.isEmpty()) return null;

        BigDecimal sum = BigDecimal.ZERO;
        for (AcademicAssessment a : filtered) {
            BigDecimal pct = a.getObtainedMarks().multiply(BigDecimal.valueOf(100))
                    .divide(a.getMaxMarks(), 2, RoundingMode.HALF_UP);
            sum = sum.add(pct);
        }
        return sum.divide(BigDecimal.valueOf(filtered.size()), 2, RoundingMode.HALF_UP);
    }

    private Integer encodeParentsEducation(String fatherEd, String motherEd) {
        if ((fatherEd == null || fatherEd.trim().isEmpty())
                && (motherEd == null || motherEd.trim().isEmpty())) {
            return null;
        }
        String combined = ((fatherEd != null ? fatherEd : "") + " " + (motherEd != null ? motherEd : "")).toUpperCase();
        if (combined.contains("PHD") || combined.contains("DOCTORATE") || combined.contains("MASTER") || combined.contains("POST")) {
            return 3;
        } else if (combined.contains("GRADUATE") || combined.contains("BACHELOR") || combined.contains("DEGREE") || combined.contains("ENGINEER")) {
            return 2;
        } else if (combined.contains("SCHOOL") || combined.contains("HSC") || combined.contains("SSC") || combined.contains("12TH") || combined.contains("10TH")) {
            return 1;
        }
        return 0; // Explicitly unclassified education level
    }

    private RiskCategory parseRiskCategory(String str, BigDecimal prob) {
        if (str != null) {
            try {
                return RiskCategory.valueOf(str.toUpperCase());
            } catch (IllegalArgumentException ignored) {
            }
        }
        if (prob.compareTo(BigDecimal.valueOf(0.65)) >= 0) return RiskCategory.HIGH;
        if (prob.compareTo(BigDecimal.valueOf(0.35)) >= 0) return RiskCategory.MEDIUM;
        return RiskCategory.LOW;
    }

    private PredictionResponseDTO mapToPredictionResponseDTO(MLPrediction p) {
        PredictionResponseDTO dto = new PredictionResponseDTO();
        dto.setId(p.getId());
        dto.setStudentId(p.getStudent().getId());
        dto.setStudentName(p.getStudent().getFirstName() + " " + p.getStudent().getLastName());
        dto.setEnrollmentNumber(p.getStudent().getEnrollmentNumber());
        dto.setDropoutProbability(p.getDropoutProbability());
        dto.setRiskCategory(p.getRiskCategory());
        dto.setModelVersion(p.getModelVersion());
        dto.setPredictionStatus(p.getPredictionStatus());
        dto.setPredictionDate(p.getPredictionDate());
        dto.setFeatureImportanceJson(p.getFeatureImportanceJson());
        dto.setNotes(p.getNotes());
        return dto;
    }

    private PredictionHistoryDTO mapToHistoryDTO(MLPrediction p) {
        return new PredictionHistoryDTO(
                p.getId(), p.getStudent().getId(),
                p.getStudent().getFirstName() + " " + p.getStudent().getLastName(),
                p.getStudent().getEnrollmentNumber(),
                p.getDropoutProbability(), p.getRiskCategory(),
                p.getModelVersion(), p.getPredictionDate(), p.getNotes()
        );
    }
}
