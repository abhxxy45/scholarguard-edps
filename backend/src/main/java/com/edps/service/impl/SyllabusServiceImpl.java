package com.edps.service.impl;

import com.edps.dto.syllabus.*;
import com.edps.entity.*;
import com.edps.entity.enums.RoleType;
import com.edps.exception.DuplicateResourceException;
import com.edps.exception.ResourceNotFoundException;
import com.edps.exception.UnauthorizedAccessException;
import com.edps.repository.*;
import com.edps.service.SyllabusService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class SyllabusServiceImpl implements SyllabusService {

    private static final Logger logger = LoggerFactory.getLogger(SyllabusServiceImpl.class);

    @Autowired
    private SyllabusRepository syllabusRepository;

    @Autowired
    private SyllabusUnitRepository syllabusUnitRepository;

    @Autowired
    private SyllabusTopicRepository syllabusTopicRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @Autowired
    private SemesterRepository semesterRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private FacultyAssignmentRepository facultyAssignmentRepository;

    @Autowired
    private FacultySubjectAssignmentRepository facultySubjectAssignmentRepository;

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Override
    @Transactional(readOnly = true)
    public List<SyllabusSummaryDTO> getSyllabusSummaries(Long courseId, Long semesterId, String category, String search, User currentUser) {
        Long effectiveCourseId = courseId;
        Set<Long> facultyAllowedCourseIds = null;

        // Role-based scope enforcement
        if (currentUser != null && currentUser.getRole() != null) {
            RoleType role = currentUser.getRole().getName();
            if (role == RoleType.STUDENT) {
                Student student = studentRepository.findByUserId(currentUser.getId())
                        .orElseThrow(() -> new ResourceNotFoundException("Student profile not found for user: " + currentUser.getUsername()));
                effectiveCourseId = student.getCourse().getId();
            } else if (role == RoleType.FACULTY) {
                facultyAllowedCourseIds = new HashSet<>();
                List<FacultySubjectAssignment> fsaList = facultySubjectAssignmentRepository.findByFacultyId(currentUser.getId());
                for (FacultySubjectAssignment fsa : fsaList) {
                    if (fsa.getCourse() != null) facultyAllowedCourseIds.add(fsa.getCourse().getId());
                    else if (fsa.getSemester() != null && fsa.getSemester().getCourse() != null) {
                        facultyAllowedCourseIds.add(fsa.getSemester().getCourse().getId());
                    }
                }

                List<FacultyAssignment> assignments = facultyAssignmentRepository.findByFacultyId(currentUser.getId());
                for (FacultyAssignment fa : assignments) {
                    Long cId = fa.getCourse() != null ? fa.getCourse().getId() : (fa.getDivision() != null && fa.getDivision().getSemester() != null && fa.getDivision().getSemester().getCourse() != null ? fa.getDivision().getSemester().getCourse().getId() : null);
                    if (cId != null) facultyAllowedCourseIds.add(cId);
                }

                if (courseId != null && !facultyAllowedCourseIds.contains(courseId)) {
                    throw new UnauthorizedAccessException("Faculty members are only authorized to access syllabus for their assigned academic programs.");
                }
            }
        }

        // Fetch subjects
        List<Subject> subjects;
        if (semesterId != null) {
            subjects = subjectRepository.findBySemesterId(semesterId);
        } else {
            subjects = subjectRepository.findAll();
        }

        // Preload all syllabuses in a single query to eliminate N+1 query overhead
        List<Syllabus> allSyllabuses = syllabusRepository.findAll();
        Map<Long, Syllabus> syllabusBySubjectId = allSyllabuses.stream()
                .filter(s -> s.getSubject() != null && s.getSubject().getId() != null)
                .collect(Collectors.toMap(
                        s -> s.getSubject().getId(),
                        s -> s,
                        (existing, replacement) -> existing
                ));

        final Long finalCourseId = effectiveCourseId;
        final Set<Long> finalFacultyAllowedCourseIds = facultyAllowedCourseIds;
        final String searchLower = search != null ? search.trim().toLowerCase() : null;
        final String categoryFilter = category != null && !category.trim().equalsIgnoreCase("ALL") ? category.trim() : null;

        // Filter subjects
        return subjects.stream()
                .filter(sub -> {
                    if (sub.getSemester() == null || sub.getSemester().getCourse() == null) return false;
                    Long subCourseId = sub.getSemester().getCourse().getId();
                    if (finalCourseId != null && !subCourseId.equals(finalCourseId)) {
                        return false;
                    }
                    if (finalFacultyAllowedCourseIds != null && !finalFacultyAllowedCourseIds.contains(subCourseId)) {
                        return false;
                    }
                    if (categoryFilter != null && !categoryFilter.equalsIgnoreCase(sub.getCategory())) {
                        return false;
                    }
                    if (searchLower != null && !searchLower.isEmpty()) {
                        boolean matchName = sub.getSubjectName() != null && sub.getSubjectName().toLowerCase().contains(searchLower);
                        boolean matchCode = sub.getSubjectCode() != null && sub.getSubjectCode().toLowerCase().contains(searchLower);
                        boolean matchCat = sub.getCategory() != null && sub.getCategory().toLowerCase().contains(searchLower);
                        if (!matchName && !matchCode && !matchCat) return false;
                    }
                    return true;
                })
                .sorted(Comparator.comparing((Subject s) -> s.getSemester().getCourse().getCourseName())
                        .thenComparing(s -> s.getSemester().getSemesterNumber())
                        .thenComparing(Subject::getSubjectCode))
                .map(sub -> mapToSummaryDTO(sub, syllabusBySubjectId.get(sub.getId())))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public SyllabusDTO getSyllabusById(Long id, User currentUser) {
        Syllabus syllabus = syllabusRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Syllabus not found with ID: " + id));

        verifyReadAuthorization(syllabus.getCourse().getId(), currentUser);
        return mapToDTO(syllabus);
    }

    @Override
    @Transactional(readOnly = true)
    public SyllabusDTO getSyllabusBySubjectId(Long subjectId, User currentUser) {
        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found with ID: " + subjectId));

        if (subject.getSemester() == null || subject.getSemester().getCourse() == null) {
            throw new ResourceNotFoundException("Subject semester or degree program association missing for ID: " + subjectId);
        }

        verifyReadAuthorization(subject.getSemester().getCourse().getId(), currentUser);
        verifyFacultySubjectAuthorization(subjectId, currentUser);

        Optional<Syllabus> syllabusOpt = syllabusRepository.findBySubjectId(subjectId);
        if (syllabusOpt.isPresent()) {
            Syllabus syl = syllabusOpt.get();
            boolean matches = syl.getSubject() != null && syl.getSubject().getId().equals(subjectId)
                    && (syl.getSemester() == null || syl.getSemester().getId().equals(subject.getSemester().getId()))
                    && (syl.getCourse() == null || syl.getCourse().getId().equals(subject.getSemester().getCourse().getId()))
                    && (syl.getStatus() == null || !"INACTIVE".equalsIgnoreCase(syl.getStatus()));
            if (matches) {
                return mapToDTO(syl);
            }
        }

        // Return empty un-added state with full subject metadata
        return createEmptySyllabusDTO(subject);
    }

    @Override
    @Transactional
    public SyllabusDTO createSyllabus(SyllabusCreateUpdateDTO dto, User adminUser) {
        Subject subject = subjectRepository.findById(dto.getSubjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found with ID: " + dto.getSubjectId()));

        if (syllabusRepository.existsBySubjectId(dto.getSubjectId())) {
            throw new DuplicateResourceException("Syllabus already exists for subject: " + subject.getSubjectName() + " (" + subject.getSubjectCode() + ")");
        }

        Semester semester = subject.getSemester();
        Course course = semester.getCourse();

        Syllabus syllabus = new Syllabus();
        syllabus.setSubject(subject);
        syllabus.setSemester(semester);
        syllabus.setCourse(course);
        syllabus.setTitle(dto.getTitle());
        syllabus.setDescription(dto.getDescription());
        syllabus.setAcademicYear(dto.getAcademicYear() != null ? dto.getAcademicYear() : semester.getAcademicYear());
        syllabus.setVersion(dto.getVersion() != null ? dto.getVersion() : "1.0");
        syllabus.setStatus(dto.getStatus() != null ? dto.getStatus() : "ACTIVE");
        syllabus.setDocumentUrl(dto.getDocumentUrl());

        if (dto.getUnits() != null) {
            for (SyllabusCreateUpdateDTO.UnitCreateUpdateDTO uDto : dto.getUnits()) {
                SyllabusUnit unit = new SyllabusUnit();
                unit.setUnitNumber(uDto.getUnitNumber() != null ? uDto.getUnitNumber() : 1);
                unit.setUnitTitle(uDto.getUnitTitle());
                unit.setDescription(uDto.getDescription());
                unit.setHours(uDto.getHours() != null ? uDto.getHours() : 0);
                unit.setDisplayOrder(uDto.getDisplayOrder() != null ? uDto.getDisplayOrder() : unit.getUnitNumber());

                if (uDto.getTopics() != null) {
                    for (SyllabusCreateUpdateDTO.TopicCreateUpdateDTO tDto : uDto.getTopics()) {
                        SyllabusTopic topic = new SyllabusTopic();
                        topic.setTopicTitle(tDto.getTopicTitle());
                        topic.setDescription(tDto.getDescription());
                        topic.setDisplayOrder(tDto.getDisplayOrder() != null ? tDto.getDisplayOrder() : 1);
                        unit.addTopic(topic);
                    }
                }
                syllabus.addUnit(unit);
            }
        }

        Syllabus saved = syllabusRepository.save(syllabus);

        logAudit(adminUser, "SYLLABUS_CREATED", "Syllabus", String.valueOf(saved.getId()),
                "Created syllabus for course: " + subject.getSubjectName() + " [" + course.getCourseCode() + "]");

        return mapToDTO(saved);
    }

    @Override
    @Transactional
    public SyllabusDTO updateSyllabus(Long id, SyllabusCreateUpdateDTO dto, User adminUser) {
        Syllabus syllabus = syllabusRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Syllabus not found with ID: " + id));

        syllabus.setTitle(dto.getTitle());
        syllabus.setDescription(dto.getDescription());
        if (dto.getAcademicYear() != null) syllabus.setAcademicYear(dto.getAcademicYear());
        if (dto.getVersion() != null) syllabus.setVersion(dto.getVersion());
        if (dto.getStatus() != null) syllabus.setStatus(dto.getStatus());
        syllabus.setDocumentUrl(dto.getDocumentUrl());

        // Update units and topics
        syllabus.getUnits().clear();
        if (dto.getUnits() != null) {
            for (SyllabusCreateUpdateDTO.UnitCreateUpdateDTO uDto : dto.getUnits()) {
                SyllabusUnit unit = new SyllabusUnit();
                unit.setUnitNumber(uDto.getUnitNumber() != null ? uDto.getUnitNumber() : 1);
                unit.setUnitTitle(uDto.getUnitTitle());
                unit.setDescription(uDto.getDescription());
                unit.setHours(uDto.getHours() != null ? uDto.getHours() : 0);
                unit.setDisplayOrder(uDto.getDisplayOrder() != null ? uDto.getDisplayOrder() : unit.getUnitNumber());

                if (uDto.getTopics() != null) {
                    for (SyllabusCreateUpdateDTO.TopicCreateUpdateDTO tDto : uDto.getTopics()) {
                        SyllabusTopic topic = new SyllabusTopic();
                        topic.setTopicTitle(tDto.getTopicTitle());
                        topic.setDescription(tDto.getDescription());
                        topic.setDisplayOrder(tDto.getDisplayOrder() != null ? tDto.getDisplayOrder() : 1);
                        unit.addTopic(topic);
                    }
                }
                syllabus.addUnit(unit);
            }
        }

        Syllabus saved = syllabusRepository.save(syllabus);

        logAudit(adminUser, "SYLLABUS_UPDATED", "Syllabus", String.valueOf(saved.getId()),
                "Updated syllabus for course: " + syllabus.getSubject().getSubjectName());

        return mapToDTO(saved);
    }

    @Override
    @Transactional
    public void deleteSyllabus(Long id, User adminUser) {
        Syllabus syllabus = syllabusRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Syllabus not found with ID: " + id));

        String subjectName = syllabus.getSubject().getSubjectName();
        syllabusRepository.delete(syllabus);

        logAudit(adminUser, "SYLLABUS_DELETED", "Syllabus", String.valueOf(id),
                "Deleted syllabus for course: " + subjectName);
    }

    // ========================================================
    // HELPERS & AUTHORIZATION
    // ========================================================

    private void verifyReadAuthorization(Long courseId, User currentUser) {
        if (currentUser == null || currentUser.getRole() == null) return;
        RoleType role = currentUser.getRole().getName();

        if (role == RoleType.STUDENT) {
            Student student = studentRepository.findByUserId(currentUser.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Student profile not found for user: " + currentUser.getUsername()));
            if (!student.getCourse().getId().equals(courseId)) {
                throw new UnauthorizedAccessException("Students are only permitted to access syllabus for their enrolled degree program: " + student.getCourse().getCourseName());
            }
        } else if (role == RoleType.FACULTY) {
            Set<Long> allowedCourseIds = new HashSet<>();
            List<FacultySubjectAssignment> fsaList = facultySubjectAssignmentRepository.findByFacultyId(currentUser.getId());
            for (FacultySubjectAssignment fsa : fsaList) {
                if (fsa.getCourse() != null) allowedCourseIds.add(fsa.getCourse().getId());
                else if (fsa.getSemester() != null && fsa.getSemester().getCourse() != null) {
                    allowedCourseIds.add(fsa.getSemester().getCourse().getId());
                }
            }

            List<FacultyAssignment> assignments = facultyAssignmentRepository.findByFacultyId(currentUser.getId());
            for (FacultyAssignment fa : assignments) {
                Long cId = fa.getCourse() != null ? fa.getCourse().getId() : (fa.getDivision() != null && fa.getDivision().getSemester() != null && fa.getDivision().getSemester().getCourse() != null ? fa.getDivision().getSemester().getCourse().getId() : null);
                if (cId != null) allowedCourseIds.add(cId);
            }

            if (!allowedCourseIds.contains(courseId)) {
                throw new UnauthorizedAccessException("Faculty members are only authorized to access syllabus for their assigned academic programs.");
            }
        }
    }

    private void verifyFacultySubjectAuthorization(Long subjectId, User currentUser) {
        if (currentUser == null || currentUser.getRole() == null) return;
        if (currentUser.getRole().getName() != RoleType.FACULTY) return;

        List<FacultySubjectAssignment> assignments = facultySubjectAssignmentRepository.findByFacultyId(currentUser.getId());
        if (!assignments.isEmpty()) {
            boolean authorized = assignments.stream().anyMatch(a -> a.getSubject().getId().equals(subjectId));
            if (!authorized) {
                Subject sub = subjectRepository.findById(subjectId).orElse(null);
                String subDesc = sub != null ? sub.getSubjectCode() + " - " + sub.getSubjectName() : "subject #" + subjectId;
                throw new UnauthorizedAccessException("Faculty access violation: You are not authorized to view the syllabus for " + subDesc);
            }
        }
    }

    private SyllabusSummaryDTO mapToSummaryDTO(Subject sub, Syllabus syl) {
        SyllabusSummaryDTO dto = new SyllabusSummaryDTO();
        dto.setSubjectId(sub.getId());
        dto.setSubjectName(sub.getSubjectName());
        dto.setSubjectCode(sub.getSubjectCode());
        dto.setCredits(sub.getCredits());
        dto.setCategory(sub.getCategory() != null ? sub.getCategory() : "Major");
        dto.setElectiveGroup(sub.getElectiveGroup());
        dto.setIsPractical(sub.getIsPractical());

        if (sub.getSemester() != null) {
            dto.setSemesterId(sub.getSemester().getId());
            dto.setSemesterNumber(sub.getSemester().getSemesterNumber());
            if (sub.getSemester().getCourse() != null) {
                dto.setCourseId(sub.getSemester().getCourse().getId());
                dto.setCourseName(sub.getSemester().getCourse().getCourseName());
                dto.setCourseCode(sub.getSemester().getCourse().getCourseCode());
            }
        }

        // Single Source of Truth: Derive existence strictly from verified syllabus relationship
        boolean hasValidSyllabus = syl != null
                && syl.getSubject() != null && syl.getSubject().getId().equals(sub.getId())
                && (syl.getSemester() == null || (sub.getSemester() != null && syl.getSemester().getId().equals(sub.getSemester().getId())))
                && (syl.getCourse() == null || (sub.getSemester() != null && sub.getSemester().getCourse() != null && syl.getCourse().getId().equals(sub.getSemester().getCourse().getId())))
                && (syl.getStatus() == null || !"INACTIVE".equalsIgnoreCase(syl.getStatus()));

        if (hasValidSyllabus) {
            dto.setSyllabusId(syl.getId());
            dto.setSyllabusTitle(syl.getTitle());
            dto.setHasSyllabus(true);
            dto.setSyllabusAvailable(true);
            // Synchronize status to AVAILABLE as the single source of truth for UI badges & filters
            dto.setStatus("AVAILABLE");
            dto.setVersion(syl.getVersion() != null ? syl.getVersion() : "1.0");
            dto.setTotalUnits(syl.getUnits() != null ? syl.getUnits().size() : 0);
            dto.setUpdatedAt(syl.getUpdatedAt());
        } else {
            dto.setSyllabusId(null);
            dto.setSyllabusTitle(null);
            dto.setHasSyllabus(false);
            dto.setSyllabusAvailable(false);
            dto.setStatus("NOT_ADDED");
            dto.setTotalUnits(0);
        }

        return dto;
    }

    private SyllabusSummaryDTO mapToSummaryDTO(Subject sub) {
        Syllabus syl = syllabusRepository.findBySubjectId(sub.getId()).orElse(null);
        return mapToSummaryDTO(sub, syl);
    }

    private SyllabusDTO mapToDTO(Syllabus s) {
        SyllabusDTO dto = new SyllabusDTO();
        dto.setId(s.getId());
        dto.setTitle(s.getTitle());
        dto.setDescription(s.getDescription());
        dto.setAcademicYear(s.getAcademicYear());
        dto.setVersion(s.getVersion());
        dto.setStatus(s.getStatus() != null && ("ACTIVE".equalsIgnoreCase(s.getStatus()) || "AVAILABLE".equalsIgnoreCase(s.getStatus())) ? "AVAILABLE" : s.getStatus());
        dto.setDocumentUrl(s.getDocumentUrl());
        dto.setCreatedAt(s.getCreatedAt());
        dto.setUpdatedAt(s.getUpdatedAt());

        if (s.getSubject() != null) {
            Subject sub = s.getSubject();
            dto.setSubjectId(sub.getId());
            dto.setSubjectName(sub.getSubjectName());
            dto.setSubjectCode(sub.getSubjectCode());
            dto.setCredits(sub.getCredits());
            dto.setCategory(sub.getCategory());
            dto.setElectiveGroup(sub.getElectiveGroup());
            dto.setIsPractical(sub.getIsPractical());
        }

        if (s.getSemester() != null) {
            dto.setSemesterId(s.getSemester().getId());
            dto.setSemesterNumber(s.getSemester().getSemesterNumber());
        }

        if (s.getCourse() != null) {
            Course c = s.getCourse();
            dto.setCourseId(c.getId());
            dto.setCourseName(c.getCourseName());
            dto.setCourseCode(c.getCourseCode());
            if (c.getDepartment() != null) {
                dto.setDepartmentId(c.getDepartment().getId());
                dto.setDepartmentName(c.getDepartment().getName());
            }
        }

        if (s.getUnits() != null) {
            List<SyllabusUnitDTO> unitDTOs = s.getUnits().stream()
                    .map(this::mapUnitToDTO)
                    .collect(Collectors.toList());
            dto.setUnits(unitDTOs);
        }

        return dto;
    }

    private SyllabusUnitDTO mapUnitToDTO(SyllabusUnit u) {
        SyllabusUnitDTO dto = new SyllabusUnitDTO();
        dto.setId(u.getId());
        dto.setSyllabusId(u.getSyllabus() != null ? u.getSyllabus().getId() : null);
        dto.setUnitNumber(u.getUnitNumber());
        dto.setUnitTitle(u.getUnitTitle());
        dto.setDescription(u.getDescription());
        dto.setHours(u.getHours());
        dto.setDisplayOrder(u.getDisplayOrder());

        if (u.getTopics() != null) {
            List<SyllabusTopicDTO> topicDTOs = u.getTopics().stream()
                    .map(t -> new SyllabusTopicDTO(t.getId(), u.getId(), t.getTopicTitle(), t.getDescription(), t.getDisplayOrder()))
                    .collect(Collectors.toList());
            dto.setTopics(topicDTOs);
        }

        return dto;
    }

    private SyllabusDTO createEmptySyllabusDTO(Subject sub) {
        SyllabusDTO dto = new SyllabusDTO();
        dto.setId(null);
        dto.setSubjectId(sub.getId());
        dto.setSubjectName(sub.getSubjectName());
        dto.setSubjectCode(sub.getSubjectCode());
        dto.setCredits(sub.getCredits());
        dto.setCategory(sub.getCategory() != null ? sub.getCategory() : "Major");
        dto.setElectiveGroup(sub.getElectiveGroup());
        dto.setIsPractical(sub.getIsPractical());

        if (sub.getSemester() != null) {
            dto.setSemesterId(sub.getSemester().getId());
            dto.setSemesterNumber(sub.getSemester().getSemesterNumber());
            if (sub.getSemester().getCourse() != null) {
                Course c = sub.getSemester().getCourse();
                dto.setCourseId(c.getId());
                dto.setCourseName(c.getCourseName());
                dto.setCourseCode(c.getCourseCode());
                if (c.getDepartment() != null) {
                    dto.setDepartmentId(c.getDepartment().getId());
                    dto.setDepartmentName(c.getDepartment().getName());
                }
            }
        }

        dto.setTitle(sub.getSubjectName() + " — Syllabus");
        dto.setDescription(null);
        dto.setStatus("NOT_ADDED");
        dto.setVersion("1.0");
        dto.setUnits(Collections.emptyList());
        return dto;
    }

    private void logAudit(User user, String action, String entityName, String entityId, String details) {
        try {
            AuditLog log = new AuditLog(user, action, entityName, entityId, "INTERNAL", details);
            auditLogRepository.save(log);
        } catch (Exception e) {
            logger.warn("Failed to write audit log: {}", e.getMessage());
        }
    }
}
