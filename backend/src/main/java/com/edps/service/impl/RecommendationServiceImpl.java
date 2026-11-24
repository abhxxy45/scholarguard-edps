package com.edps.service.impl;

import com.edps.dto.academic.AcademicProgressDTO;
import com.edps.dto.recommendation.RecommendationDTO;
import com.edps.entity.MLPrediction;
import com.edps.entity.Recommendation;
import com.edps.entity.Student;
import com.edps.entity.User;
import com.edps.entity.enums.FeeStatus;
import com.edps.entity.enums.RecommendationType;
import com.edps.entity.enums.RiskCategory;
import com.edps.exception.ResourceNotFoundException;
import com.edps.exception.UnauthorizedAccessException;
import com.edps.repository.MLPredictionRepository;
import com.edps.repository.RecommendationRepository;
import com.edps.repository.StudentRepository;
import com.edps.repository.UserRepository;
import com.edps.service.AcademicPerformanceService;
import com.edps.service.RecommendationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class RecommendationServiceImpl implements RecommendationService {

    private static final Logger logger = LoggerFactory.getLogger(RecommendationServiceImpl.class);

    @Autowired
    private RecommendationRepository recommendationRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private MLPredictionRepository predictionRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AcademicPerformanceService academicPerformanceService;

    @Override
    public List<RecommendationDTO> generateRecommendations(Long studentId, Long predictionId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));

        MLPrediction prediction = null;
        if (predictionId != null) {
            prediction = predictionRepository.findById(predictionId).orElse(null);
        } else {
            prediction = predictionRepository.findFirstByStudentIdOrderByPredictionDateDesc(studentId).orElse(null);
        }

        AcademicProgressDTO progress = academicPerformanceService.getAcademicProgress(studentId);
        List<Recommendation> newRecommendations = new ArrayList<>();

        // 1. Attendance Recovery Plan (if attendance < 75%)
        if (progress.getOverallAttendancePercentage() != null && progress.getOverallAttendancePercentage().doubleValue() < 75.0) {
            if (!recommendationRepository.existsByStudentIdAndRecommendationTypeAndStatus(
                    studentId, RecommendationType.ATTENDANCE_IMPROVEMENT, "ACTIVE")) {
                Recommendation rec = new Recommendation(
                        student, prediction,
                        RecommendationType.ATTENDANCE_IMPROVEMENT,
                        "Attendance Recovery & Regularity Plan",
                        String.format("Current overall attendance is %.1f%%, falling below the mandatory 75%% institutional threshold. Attend all upcoming lectures, communicate with course teachers regarding missed labs, and seek mentor approval for an attendance recovery schedule.",
                                progress.getOverallAttendancePercentage().doubleValue()),
                        "ACTIVE"
                );
                newRecommendations.add(recommendationRepository.save(rec));
            }
        }

        // 2. Academic Support & Continuous Assessment Guidance (internal / unit test marks < 60%)
        boolean lowInternals = progress.getAverageInternalMarks() != null && progress.getAverageInternalMarks().doubleValue() < 60.0;
        boolean lowUnitTests = progress.getAverageUnitTestMarks() != null && progress.getAverageUnitTestMarks().doubleValue() < 60.0;
        if (lowInternals || lowUnitTests) {
            if (!recommendationRepository.existsByStudentIdAndRecommendationTypeAndStatus(
                    studentId, RecommendationType.ACADEMIC_GUIDANCE, "ACTIVE")) {
                Recommendation rec = new Recommendation(
                        student, prediction,
                        RecommendationType.ACADEMIC_GUIDANCE,
                        "Continuous Evaluation & Exam Mastery Plan",
                        "Internal test scores indicate difficulty in core course concepts. Engage in department peer-tutoring sessions, solve previous semester question papers, and meet course instructors during scheduled doubt-clearing sessions.",
                        "ACTIVE"
                );
                newRecommendations.add(recommendationRepository.save(rec));
            }
        }

        // 3. Backlog Remediation Strategy (if active backlogs > 0)
        if (progress.getActiveBacklogsCount() != null && progress.getActiveBacklogsCount() > 0) {
            if (!recommendationRepository.existsByStudentIdAndRecommendationTypeAndStatus(
                    studentId, RecommendationType.BACKLOG_CLEARANCE, "ACTIVE")) {
                Recommendation rec = new Recommendation(
                        student, prediction,
                        RecommendationType.BACKLOG_CLEARANCE,
                        "Remedial Coursework & Backlog Clearance Roadmap",
                        String.format("You currently have %d uncleared subject backlog(s). Register for the upcoming remedial exam cycle, obtain supplementary notes from your department mentor, and reserve 1.5 hours daily dedicated study time for backlogged subjects.",
                                progress.getActiveBacklogsCount()),
                        "ACTIVE"
                );
                newRecommendations.add(recommendationRepository.save(rec));
            }
        }

        // 4. Urgent Counseling & Mentoring (if prediction risk is HIGH)
        if (prediction != null && (prediction.getRiskCategory() == RiskCategory.HIGH ||
                (prediction.getDropoutProbability() != null && prediction.getDropoutProbability().doubleValue() >= 0.65))) {
            if (!recommendationRepository.existsByStudentIdAndRecommendationTypeAndStatus(
                    studentId, RecommendationType.COUNSELING_SUGGESTION, "ACTIVE")) {
                Recommendation rec = new Recommendation(
                        student, prediction,
                        RecommendationType.COUNSELING_SUGGESTION,
                        "Personalized Faculty Mentoring & Academic Counseling",
                        "The machine learning prediction engine detected critical cumulative dropout risk signals. A dedicated faculty mentor has been assigned to schedule a 1-on-1 counseling session and design a structured recovery action plan.",
                        "ACTIVE"
                );
                newRecommendations.add(recommendationRepository.save(rec));
            }
        }

        // 5. Financial Assistance & Fee Planning (if fee is overdue/pending)
        boolean hasPendingFees = student.getFeeStatus() == FeeStatus.PENDING ||
                student.getFeeStatus() == FeeStatus.OVERDUE ||
                (student.getFeePendingAmount() != null && student.getFeePendingAmount().compareTo(BigDecimal.ZERO) > 0);
        if (hasPendingFees) {
            if (!recommendationRepository.existsByStudentIdAndRecommendationTypeAndStatus(
                    studentId, RecommendationType.FINANCIAL_SUPPORT, "ACTIVE")) {
                Recommendation rec = new Recommendation(
                        student, prediction,
                        RecommendationType.FINANCIAL_SUPPORT,
                        "Scholarship & Tuition Fee Support Assistance",
                        "Outstanding fee balance detected. Contact the college financial aid desk or Dean of Student Welfare to apply for fee installment arrangements, state scholarship schemes, or institutional emergency assistance.",
                        "ACTIVE"
                );
                newRecommendations.add(recommendationRepository.save(rec));
            }
        }

        // 6. Enrichment Guidance (if student is performing well and no high risk)
        if (newRecommendations.isEmpty()) {
            boolean hasAnyActive = recommendationRepository.countByStudentIdAndStatus(studentId, "ACTIVE") > 0;
            if (!hasAnyActive) {
                Recommendation rec = new Recommendation(
                        student, prediction,
                        RecommendationType.STUDY_RECOMMENDATION,
                        "Advanced Technical Projects & Career Acceleration",
                        "Your academic and attendance standing is strong! Maximize your competitive advantage by engaging in open-source software contributions, research papers, and technical hackathons.",
                        "ACTIVE"
                );
                newRecommendations.add(recommendationRepository.save(rec));
            }
        }

        logger.info("Generated {} new tailored recommendation(s) for student {}", newRecommendations.size(), student.getEnrollmentNumber());
        return getRecommendationsByStudent(studentId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<RecommendationDTO> getRecommendationsByStudent(Long studentId) {
        List<Recommendation> list = recommendationRepository.findByStudentIdOrderByGeneratedAtDesc(studentId);
        return list.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<RecommendationDTO> getMyRecommendations(Long studentUserId) {
        Student student = studentRepository.findByUserId(studentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not linked to user account: " + studentUserId));

        return getRecommendationsByStudent(student.getId());
    }

    @Override
    public RecommendationDTO updateRecommendationStatus(Long recommendationId, String status, Long currentUserId) {
        Recommendation rec = recommendationRepository.findById(recommendationId)
                .orElseThrow(() -> new ResourceNotFoundException("Recommendation", "id", recommendationId));

        // Ownership / Authorization check
        User user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUserId));

        boolean isStaff = user.getRole().getName().name().equals("ADMIN") || user.getRole().getName().name().equals("FACULTY");
        if (!isStaff) {
            if (rec.getStudent().getUser() == null || !rec.getStudent().getUser().getId().equals(currentUserId)) {
                throw new UnauthorizedAccessException("Forbidden: You cannot modify another student's recommendation status");
            }
        }

        rec.setStatus(status.toUpperCase());
        Recommendation updated = recommendationRepository.save(rec);
        return mapToDTO(updated);
    }

    private RecommendationDTO mapToDTO(Recommendation r) {
        RecommendationDTO dto = new RecommendationDTO();
        dto.setId(r.getId());
        dto.setStudentId(r.getStudent() != null ? r.getStudent().getId() : null);
        dto.setStudentName(r.getStudent() != null ? r.getStudent().getFullName() : null);
        dto.setEnrollmentNumber(r.getStudent() != null ? r.getStudent().getEnrollmentNumber() : null);
        dto.setPredictionId(r.getPrediction() != null ? r.getPrediction().getId() : null);
        dto.setRecommendationType(r.getRecommendationType());
        dto.setTitle(r.getTitle());
        dto.setDescription(r.getDescription());
        dto.setStatus(r.getStatus());
        dto.setGeneratedAt(r.getGeneratedAt());
        return dto;
    }
}
