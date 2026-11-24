package com.edps.service.impl;

import com.edps.dto.intervention.InterventionProgressUpdateDTO;
import com.edps.dto.intervention.InterventionRequestDTO;
import com.edps.dto.intervention.InterventionResponseDTO;
import com.edps.dto.intervention.InterventionUpdateDTO;
import com.edps.entity.Intervention;
import com.edps.entity.MLPrediction;
import com.edps.entity.Student;
import com.edps.entity.User;
import com.edps.entity.enums.ImprovementStatus;
import com.edps.entity.enums.InterventionStatus;
import com.edps.entity.enums.NotificationType;
import com.edps.exception.DuplicateResourceException;
import com.edps.exception.ResourceNotFoundException;
import com.edps.repository.InterventionRepository;
import com.edps.repository.MLPredictionRepository;
import com.edps.repository.StudentRepository;
import com.edps.repository.UserRepository;
import com.edps.service.InterventionService;
import com.edps.service.NotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class InterventionServiceImpl implements InterventionService {

    private static final Logger logger = LoggerFactory.getLogger(InterventionServiceImpl.class);

    @Autowired
    private InterventionRepository interventionRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MLPredictionRepository predictionRepository;

    @Autowired
    private NotificationService notificationService;

    @Override
    public InterventionResponseDTO createIntervention(InterventionRequestDTO dto, Long facultyUserId) {
        Student student = studentRepository.findById(dto.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", dto.getStudentId()));

        User faculty = userRepository.findById(facultyUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", facultyUserId));

        validateDateWindow(dto.getScheduledDate(), null, dto.getFollowUpDate());

        if (interventionRepository.existsByStudentIdAndInterventionTypeAndStatusIn(
                student.getId(),
                dto.getInterventionType(),
                Arrays.asList(
                        InterventionStatus.SCHEDULED,
                        InterventionStatus.IN_PROGRESS,
                        InterventionStatus.FOLLOW_UP_REQUIRED))) {
            throw new DuplicateResourceException(
                    "An active intervention of this type already exists for the selected student. "
                            + "Update the existing case instead of creating a duplicate.");
        }

        MLPrediction prediction = null;
        if (dto.getPredictionId() != null) {
            prediction = predictionRepository.findById(dto.getPredictionId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Prediction", "id", dto.getPredictionId()));
            if (prediction.getStudent() == null
                    || !student.getId().equals(prediction.getStudent().getId())) {
                throw new IllegalArgumentException(
                        "The selected prediction does not belong to the selected student.");
            }
        } else {
            prediction = predictionRepository.findFirstByStudentIdOrderByPredictionDateDesc(dto.getStudentId()).orElse(null);
        }

        Intervention intervention = new Intervention();
        intervention.setStudent(student);
        intervention.setFaculty(faculty);
        intervention.setPrediction(prediction);
        intervention.setInterventionType(dto.getInterventionType());
        intervention.setTitle(dto.getTitle());
        intervention.setActionPlan(dto.getActionPlan());
        intervention.setScheduledDate(dto.getScheduledDate());
        intervention.setFollowUpDate(dto.getFollowUpDate());
        intervention.setStatus(InterventionStatus.SCHEDULED);
        intervention.setImprovementStatus(ImprovementStatus.PENDING_EVALUATION);
        intervention.setFacultyRemarks(dto.getFacultyRemarks());

        Intervention saved = interventionRepository.save(intervention);
        logger.info("Created intervention #{} ({}) for student {}", saved.getId(), saved.getInterventionType(), student.getEnrollmentNumber());

        // Notify student if user account is linked
        if (student.getUser() != null) {
            try {
                String notifTitle = "Mentoring Session Scheduled: " + saved.getTitle();
                String notifMsg = String.format("Mentor %s scheduled an intervention (%s) on %s. Plan: %s",
                        faculty.getFullName(), saved.getInterventionType().name().replace('_', ' '), saved.getScheduledDate(), saved.getActionPlan());
                notificationService.createNotification(student.getUser().getId(), faculty.getId(),
                        NotificationType.COUNSELING_REMINDER, notifTitle, notifMsg, saved.getId());
            } catch (Exception e) {
                logger.warn("Could not dispatch student notification for intervention #{}: {}", saved.getId(), e.getMessage());
            }
        }

        return mapToDTO(saved);
    }

    @Override
    public InterventionResponseDTO updateIntervention(Long id, InterventionUpdateDTO dto, Long facultyUserId) {
        Intervention intervention = interventionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Intervention", "id", id));

        if (dto.getStatus() != null) {
            validateStatusTransition(intervention.getStatus(), dto.getStatus());
        }

        LocalDate effectiveScheduledDate = dto.getScheduledDate() != null
                ? dto.getScheduledDate()
                : intervention.getScheduledDate();
        LocalDate effectiveConductedDate = dto.getConductedDate() != null
                ? dto.getConductedDate()
                : intervention.getConductedDate();
        LocalDate effectiveFollowUpDate = dto.getFollowUpDate() != null
                ? dto.getFollowUpDate()
                : intervention.getFollowUpDate();
        validateDateWindow(effectiveScheduledDate, effectiveConductedDate, effectiveFollowUpDate);

        if (dto.getInterventionType() != null) intervention.setInterventionType(dto.getInterventionType());
        if (dto.getTitle() != null) intervention.setTitle(dto.getTitle());
        if (dto.getActionPlan() != null) intervention.setActionPlan(dto.getActionPlan());
        if (dto.getScheduledDate() != null) intervention.setScheduledDate(dto.getScheduledDate());
        if (dto.getConductedDate() != null) intervention.setConductedDate(dto.getConductedDate());
        if (dto.getFollowUpDate() != null) intervention.setFollowUpDate(dto.getFollowUpDate());
        if (dto.getStatus() != null) intervention.setStatus(dto.getStatus());
        if (dto.getImprovementStatus() != null) intervention.setImprovementStatus(dto.getImprovementStatus());
        if (dto.getFacultyRemarks() != null) intervention.setFacultyRemarks(dto.getFacultyRemarks());

        if (dto.getStatus() != null) {
            applyStatusSideEffects(intervention, dto.getStatus());
        }

        Intervention updated = interventionRepository.save(intervention);
        return mapToDTO(updated);
    }

    @Override
    public InterventionResponseDTO updateInterventionProgress(Long id, InterventionProgressUpdateDTO dto, Long facultyUserId) {
        Intervention intervention = interventionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Intervention", "id", id));

        if (dto.getStatus() == null) {
            throw new IllegalArgumentException("Intervention status is required.");
        }
        validateStatusTransition(intervention.getStatus(), dto.getStatus());

        LocalDate effectiveConductedDate = dto.getConductedDate() != null
                ? dto.getConductedDate()
                : intervention.getConductedDate();
        LocalDate effectiveFollowUpDate = dto.getFollowUpDate() != null
                ? dto.getFollowUpDate()
                : intervention.getFollowUpDate();
        validateDateWindow(intervention.getScheduledDate(), effectiveConductedDate, effectiveFollowUpDate);

        intervention.setStatus(dto.getStatus());
        if (dto.getImprovementStatus() != null) {
            intervention.setImprovementStatus(dto.getImprovementStatus());
        }
        if (dto.getConductedDate() != null) {
            intervention.setConductedDate(dto.getConductedDate());
        }
        if (dto.getFollowUpDate() != null) {
            intervention.setFollowUpDate(dto.getFollowUpDate());
        }
        if (dto.getFacultyRemarks() != null) {
            intervention.setFacultyRemarks(dto.getFacultyRemarks());
        }

        applyStatusSideEffects(intervention, dto.getStatus());

        Intervention updated = interventionRepository.save(intervention);
        logger.info("Updated progress for intervention #{} to status={}", id, updated.getStatus());

        // Notify student of progress/status update
        if (updated.getStudent() != null && updated.getStudent().getUser() != null) {
            try {
                String notifTitle = "Intervention Progress Update: " + updated.getTitle();
                String notifMsg = String.format("Your mentoring case status has been updated to %s. Faculty notes: %s",
                        updated.getStatus().name().replace('_', ' '),
                        updated.getFacultyRemarks() != null ? updated.getFacultyRemarks() : "Follow the recommended action roadmap.");
                notificationService.createNotification(updated.getStudent().getUser().getId(), facultyUserId,
                        NotificationType.INTERVENTION_UPDATE, notifTitle, notifMsg, updated.getId());
            } catch (Exception e) {
                logger.warn("Could not dispatch student update notification for intervention #{}: {}", updated.getId(), e.getMessage());
            }
        }

        return mapToDTO(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public InterventionResponseDTO getInterventionById(Long id) {
        Intervention intervention = interventionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Intervention", "id", id));
        return mapToDTO(intervention);
    }

    @Override
    @Transactional(readOnly = true)
    public List<InterventionResponseDTO> getInterventionsByStudent(Long studentId) {
        List<Intervention> list = interventionRepository.findByStudentIdOrderByScheduledDateDesc(studentId);
        return list.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<InterventionResponseDTO> getMyInterventions(Long studentUserId) {
        Student student = studentRepository.findByUserId(studentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not linked to user account: " + studentUserId));

        return getInterventionsByStudent(student.getId());
    }

    @Override
    @Transactional(readOnly = true)
    public List<InterventionResponseDTO> getAllInterventions() {
        List<Intervention> list = interventionRepository.findAllByOrderByScheduledDateDesc();
        return list.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<InterventionResponseDTO> getFacultyInterventions(Long facultyUserId) {
        List<Intervention> list = interventionRepository.findByFacultyIdOrderByScheduledDateDesc(facultyUserId);
        return list.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    private void validateDateWindow(LocalDate scheduledDate, LocalDate conductedDate, LocalDate followUpDate) {
        if (scheduledDate == null) {
            throw new IllegalArgumentException("A scheduled date is required for every intervention.");
        }
        if (conductedDate != null && conductedDate.isBefore(scheduledDate)) {
            throw new IllegalArgumentException(
                    "The conducted date cannot be earlier than the scheduled intervention date.");
        }
        if (followUpDate != null && followUpDate.isBefore(scheduledDate)) {
            throw new IllegalArgumentException(
                    "The follow-up date cannot be earlier than the scheduled intervention date.");
        }
    }

    private void validateStatusTransition(InterventionStatus current, InterventionStatus target) {
        if (current == null || target == null) {
            return;
        }
        if (!current.canTransitionTo(target)) {
            throw new IllegalArgumentException(String.format(
                    "Invalid intervention status transition: %s -> %s. Follow the planned workflow and reopen completed cases only as Follow-up Required.",
                    current.name(), target.name()));
        }
    }

    private void applyStatusSideEffects(Intervention intervention, InterventionStatus target) {
        if (target == InterventionStatus.FOLLOW_UP_REQUIRED && intervention.getFollowUpDate() == null) {
            throw new IllegalArgumentException(
                    "A follow-up date is required when marking an intervention as Follow-up Required.");
        }
        if (target == InterventionStatus.COMPLETED && intervention.getConductedDate() == null) {
            LocalDate today = LocalDate.now();
            if (intervention.getScheduledDate() != null && intervention.getScheduledDate().isAfter(today)) {
                throw new IllegalArgumentException(
                        "An intervention cannot be completed before its scheduled date. "
                                + "Record the actual conducted date or update the schedule first.");
            }
            intervention.setConductedDate(today);
        }
        if (target == InterventionStatus.CANCELLED) {
            intervention.setFollowUpDate(null);
        }
    }

    private InterventionResponseDTO mapToDTO(Intervention i) {
        InterventionResponseDTO dto = new InterventionResponseDTO();
        dto.setId(i.getId());
        dto.setStudentId(i.getStudent() != null ? i.getStudent().getId() : null);
        dto.setStudentName(i.getStudent() != null ? i.getStudent().getFullName() : null);
        dto.setEnrollmentNumber(i.getStudent() != null ? i.getStudent().getEnrollmentNumber() : null);
        dto.setDepartmentCode(i.getStudent() != null && i.getStudent().getDepartment() != null ? i.getStudent().getDepartment().getCode() : null);
        dto.setCourseName(i.getStudent() != null && i.getStudent().getCourse() != null ? i.getStudent().getCourse().getCourseName() : null);
        dto.setDivisionName(i.getStudent() != null && i.getStudent().getDivision() != null ? i.getStudent().getDivision().getDivisionName() : null);
        dto.setSemesterNumber(i.getStudent() != null && i.getStudent().getSemester() != null ? i.getStudent().getSemester().getSemesterNumber() : null);

        dto.setFacultyId(i.getFaculty() != null ? i.getFaculty().getId() : null);
        dto.setFacultyName(i.getFaculty() != null ? i.getFaculty().getFullName() : null);

        dto.setPredictionId(i.getPrediction() != null ? i.getPrediction().getId() : null);
        dto.setRiskCategory(i.getPrediction() != null && i.getPrediction().getRiskCategory() != null ? i.getPrediction().getRiskCategory().name() : null);
        dto.setRiskScore(i.getPrediction() != null ? i.getPrediction().getDropoutProbability() : null);

        dto.setInterventionType(i.getInterventionType());
        dto.setTitle(i.getTitle());
        dto.setActionPlan(i.getActionPlan());
        dto.setScheduledDate(i.getScheduledDate());
        dto.setConductedDate(i.getConductedDate());
        dto.setFollowUpDate(i.getFollowUpDate());
        dto.setStatus(i.getStatus());
        dto.setImprovementStatus(i.getImprovementStatus());
        dto.setFacultyRemarks(i.getFacultyRemarks());
        dto.setCreatedAt(i.getCreatedAt());
        dto.setUpdatedAt(i.getUpdatedAt());
        return dto;
    }
}
