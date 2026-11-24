package com.edps.service;

import com.edps.dto.faculty.FacultyRiskStudentDTO;
import com.edps.entity.Intervention;
import com.edps.entity.MLPrediction;
import com.edps.entity.Student;
import com.edps.entity.enums.InterventionStatus;
import com.edps.exception.UnauthorizedAccessException;
import com.edps.repository.AttendanceRecordRepository;
import com.edps.repository.InterventionRepository;
import com.edps.repository.MLPredictionRepository;
import com.edps.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class FacultyRiskService {

    @Autowired
    private FacultyScopeService facultyScopeService;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private MLPredictionRepository predictionRepository;

    @Autowired
    private InterventionRepository interventionRepository;

    @Autowired
    private AttendanceRecordRepository attendanceRecordRepository;

    public List<FacultyRiskStudentDTO> getRiskRoster(Long facultyUserId, Long divisionId) {
        Set<Long> allowedDivisionIds = facultyScopeService.getAllowedDivisionIds(facultyUserId);
        if (divisionId != null && !allowedDivisionIds.contains(divisionId)) {
            throw new UnauthorizedAccessException(
                    "Faculty access violation: The requested division is outside your assigned classes.");
        }

        List<Student> students = divisionId != null
                ? studentRepository.findByDivisionId(divisionId)
                : studentRepository.findByDivisionIdIn(new ArrayList<>(allowedDivisionIds));

        students = students.stream()
                .filter(student -> student.getDivision() != null
                        && allowedDivisionIds.contains(student.getDivision().getId()))
                .collect(Collectors.toList());

        if (students.isEmpty()) {
            return Collections.emptyList();
        }

        List<Long> studentIds = students.stream().map(Student::getId).collect(Collectors.toList());
        Map<Long, MLPrediction> latestPredictions = new HashMap<>();
        for (MLPrediction prediction : predictionRepository.findLatestPredictionPerStudent()) {
            if (prediction.getStudent() != null
                    && studentIds.contains(prediction.getStudent().getId())
                    && !latestPredictions.containsKey(prediction.getStudent().getId())) {
                latestPredictions.put(prediction.getStudent().getId(), prediction);
            }
        }

        Map<Long, List<Intervention>> interventionsByStudent = new HashMap<>();
        for (Intervention intervention : interventionRepository.findByStudentIdInOrderByScheduledDateDesc(studentIds)) {
            if (intervention.getStudent() != null) {
                interventionsByStudent
                        .computeIfAbsent(intervention.getStudent().getId(), key -> new ArrayList<>())
                        .add(intervention);
            }
        }

        List<FacultyRiskStudentDTO> roster = new ArrayList<>();
        for (Student student : students) {
            FacultyRiskStudentDTO dto = new FacultyRiskStudentDTO();
            dto.setStudentId(student.getId());
            dto.setStudentName(student.getFullName());
            dto.setEnrollmentNumber(student.getEnrollmentNumber());
            dto.setRollNumber(student.getRollNumber());
            if (student.getDepartment() != null) {
                dto.setDepartmentCode(student.getDepartment().getCode());
                dto.setDepartmentName(student.getDepartment().getName());
            }
            if (student.getCourse() != null) {
                dto.setCourseName(student.getCourse().getCourseName());
            }
            if (student.getDivision() != null) {
                dto.setDivisionId(student.getDivision().getId());
                dto.setDivisionName(student.getDivision().getDivisionName());
            }
            if (student.getSemester() != null) {
                dto.setSemesterNumber(student.getSemester().getSemesterNumber());
            }
            dto.setAttendancePercentage(attendanceRecordRepository.findAverageAttendanceByStudentId(student.getId()));

            MLPrediction prediction = latestPredictions.get(student.getId());
            if (prediction != null) {
                dto.setLatestPredictionId(prediction.getId());
                dto.setRiskCategory(prediction.getRiskCategory() != null ? prediction.getRiskCategory().name() : null);
                dto.setRiskScore(prediction.getDropoutProbability());
                dto.setPredictionDate(prediction.getPredictionDate());
                dto.setModelVersion(prediction.getModelVersion());
            }

            List<Intervention> studentInterventions = interventionsByStudent.getOrDefault(student.getId(), Collections.emptyList());
            populateInterventionSummary(dto, studentInterventions);
            roster.add(dto);
        }

        roster.sort(Comparator
                .comparing(FacultyRiskStudentDTO::getRiskScore, Comparator.nullsLast(Comparator.reverseOrder()))
                .thenComparing(dto -> riskRank(dto.getRiskCategory()))
                .thenComparing(FacultyRiskStudentDTO::getStudentName, Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER)));
        return roster;
    }

    private void populateInterventionSummary(FacultyRiskStudentDTO dto, List<Intervention> interventions) {
        if (interventions == null || interventions.isEmpty()) {
            return;
        }

        LocalDate today = LocalDate.now();
        long activeCount = 0;
        long followUpDue = 0;
        Set<String> statuses = new LinkedHashSet<>();

        for (Intervention intervention : interventions) {
            if (intervention.getStatus() != null) {
                statuses.add(intervention.getStatus().name());
            }
            boolean closed = intervention.getStatus() == InterventionStatus.COMPLETED
                    || intervention.getStatus() == InterventionStatus.CANCELLED;
            if (!closed) {
                activeCount++;
            }
            if (!closed && intervention.getFollowUpDate() != null && !intervention.getFollowUpDate().isAfter(today)) {
                followUpDue++;
            }
        }

        Intervention latest = interventions.get(0);
        dto.setTotalInterventions(interventions.size());
        dto.setActiveInterventions(activeCount);
        dto.setFollowUpDueCount(followUpDue);
        dto.setLatestInterventionStatus(latest.getStatus() != null ? latest.getStatus().name() : null);
        dto.setLatestInterventionType(latest.getInterventionType() != null ? latest.getInterventionType().name() : null);
        dto.setLatestFollowUpDate(latest.getFollowUpDate());
        dto.setInterventionStatuses(new ArrayList<>(statuses));
    }

    private int riskRank(String riskCategory) {
        if ("HIGH".equalsIgnoreCase(riskCategory)) return 0;
        if ("MEDIUM".equalsIgnoreCase(riskCategory)) return 1;
        if ("LOW".equalsIgnoreCase(riskCategory)) return 2;
        return 3;
    }
}
