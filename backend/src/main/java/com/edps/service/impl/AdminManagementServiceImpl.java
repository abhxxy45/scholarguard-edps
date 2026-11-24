package com.edps.service.impl;

import com.edps.dto.academic.*;
import com.edps.dto.admin.*;
import com.edps.entity.*;
import com.edps.entity.enums.AccountStatus;
import com.edps.entity.enums.RoleType;
import com.edps.entity.enums.SemesterTerm;
import com.edps.exception.DuplicateResourceException;
import com.edps.exception.ResourceNotFoundException;
import com.edps.repository.*;
import com.edps.service.AdminManagementService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class AdminManagementServiceImpl implements AdminManagementService {

    private static final Logger logger = LoggerFactory.getLogger(AdminManagementServiceImpl.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private SemesterRepository semesterRepository;

    @Autowired
    private DivisionRepository divisionRepository;

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private FacultyAssignmentRepository facultyAssignmentRepository;

    @Autowired
    private FacultySubjectAssignmentRepository facultySubjectAssignmentRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    // In-memory configurable system settings
    private final AdminSettingsDTO systemSettings = new AdminSettingsDTO();

    // ========================================================
    // 1. USER MANAGEMENT
    // ========================================================

    @Override
    @Transactional(readOnly = true)
    public List<UserManagementDTO> getAllUsers(String search, String role, AccountStatus status) {
        List<User> users = userRepository.findAll();

        return users.stream()
                .filter(u -> {
                    if (search != null && !search.trim().isEmpty()) {
                        String s = search.toLowerCase().trim();
                        boolean match = (u.getUsername() != null && u.getUsername().toLowerCase().contains(s))
                                || (u.getFullName() != null && u.getFullName().toLowerCase().contains(s))
                                || (u.getEmail() != null && u.getEmail().toLowerCase().contains(s));
                        if (!match) return false;
                    }
                    if (role != null && !role.trim().isEmpty()) {
                        if (u.getRole() == null || !u.getRole().getName().name().equalsIgnoreCase(role.trim())) {
                            return false;
                        }
                    }
                    if (status != null) {
                        if (u.getStatus() != status) {
                            return false;
                        }
                    }
                    return true;
                })
                .map(this::mapToUserDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public UserManagementDTO updateUserStatus(Long userId, AccountStatus status, User adminUser) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        AccountStatus oldStatus = user.getStatus();
        if (status == null) {
            status = (oldStatus == AccountStatus.ACTIVE) ? AccountStatus.INACTIVE : AccountStatus.ACTIVE;
        }
        user.setStatus(status);
        User saved = userRepository.save(user);

        logAudit(adminUser, "USER_STATUS_UPDATED", "User", String.valueOf(userId),
                "Admin changed status of user " + user.getUsername() + " from " + oldStatus + " to " + status);

        return mapToUserDTO(saved);
    }

    // ========================================================
    // 2. FACULTY MANAGEMENT
    // ========================================================

    @Override
    @Transactional(readOnly = true)
    public List<UserManagementDTO> getAllFaculty() {
        Role facultyRole = roleRepository.findByName(RoleType.FACULTY)
                .orElseThrow(() -> new ResourceNotFoundException("Role FACULTY not found"));

        return userRepository.findByRole(facultyRole).stream()
                .map(this::mapToUserDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public UserManagementDTO createFaculty(CreateFacultyDTO dto, User adminUser) {
        if (userRepository.existsByUsername(dto.getUsername().trim())) {
            throw new DuplicateResourceException("User", "username", dto.getUsername());
        }
        if (userRepository.existsByEmail(dto.getEmail().trim())) {
            throw new DuplicateResourceException("User", "email", dto.getEmail());
        }

        Role facultyRole = roleRepository.findByName(RoleType.FACULTY)
                .orElseThrow(() -> new ResourceNotFoundException("Role FACULTY not found"));

        User faculty = new User();
        faculty.setUsername(dto.getUsername().trim());
        faculty.setEmail(dto.getEmail().trim().toLowerCase());
        faculty.setFullName(dto.getFullName().trim());
        faculty.setPhoneNumber(dto.getPhoneNumber());
        faculty.setPasswordHash(passwordEncoder.encode(dto.getPassword()));
        faculty.setRole(facultyRole);
        faculty.setStatus(AccountStatus.ACTIVE);

        User saved = userRepository.save(faculty);

        // Class Responsibility Assignment if provided
        if (dto.getDivisionId() != null) {
            Department dept = (dto.getDepartmentId() != null) ? departmentRepository.findById(dto.getDepartmentId()).orElse(null) : null;
            Course course = (dto.getCourseId() != null) ? courseRepository.findById(dto.getCourseId()).orElse(null) : null;
            Division division = divisionRepository.findById(dto.getDivisionId()).orElse(null);
            Semester semester = (dto.getSemesterId() != null) ? semesterRepository.findById(dto.getSemesterId()).orElse(division != null ? division.getSemester() : null) : (division != null ? division.getSemester() : null);

            if (division != null) {
                if (course == null && division.getSemester() != null) course = division.getSemester().getCourse();
                if (dept == null && course != null) dept = course.getDepartment();

                if (dept != null && course != null) {
                    FacultyAssignment fa = new FacultyAssignment();
                    fa.setFaculty(saved);
                    String fid = dto.getFacultyIdNumber();
                    if (fid == null || fid.trim().isEmpty()) {
                        fid = "FAC" + saved.getId();
                    }
                    fa.setFacultyIdNumber(fid.trim().toUpperCase());
                    fa.setDepartment(dept);
                    fa.setCourse(course);
                    fa.setSemester(semester);
                    fa.setDivision(division);
                    fa.setDesignation(dto.getDesignation() != null ? dto.getDesignation().trim() : "Assistant Professor & Counselor");
                    facultyAssignmentRepository.save(fa);
                }
            }
        }

        logAudit(adminUser, "FACULTY_CREATED", "User", String.valueOf(saved.getId()),
                "Admin created faculty account: " + saved.getUsername() + " (" + saved.getFullName() + ")");

        return mapToUserDTO(saved);
    }

    @Override
    @Transactional
    public UserManagementDTO updateFaculty(Long facultyId, CreateFacultyDTO dto, User adminUser) {
        User faculty = userRepository.findById(facultyId)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty user not found with ID: " + facultyId));

        if (!faculty.getEmail().equalsIgnoreCase(dto.getEmail().trim())) {
            if (userRepository.existsByEmail(dto.getEmail().trim())) {
                throw new DuplicateResourceException("User", "email", dto.getEmail());
            }
            faculty.setEmail(dto.getEmail().trim().toLowerCase());
        }

        faculty.setFullName(dto.getFullName().trim());
        if (dto.getPhoneNumber() != null) {
            faculty.setPhoneNumber(dto.getPhoneNumber().trim());
        }
        if (dto.getPassword() != null && !dto.getPassword().trim().isEmpty()) {
            faculty.setPasswordHash(passwordEncoder.encode(dto.getPassword().trim()));
        }

        User saved = userRepository.save(faculty);

        logAudit(adminUser, "FACULTY_UPDATED", "User", String.valueOf(saved.getId()),
                "Admin updated faculty profile: " + saved.getUsername());

        return mapToUserDTO(saved);
    }

    @Override
    @Transactional
    public UserManagementDTO assignFacultyClass(Long facultyId, FacultyAssignmentDTO dto, User adminUser) {
        User faculty = userRepository.findById(facultyId)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty user not found with ID: " + facultyId));

        Department dept = departmentRepository.findById(dto.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with ID: " + dto.getDepartmentId()));

        Course course = courseRepository.findById(dto.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with ID: " + dto.getCourseId()));

        Division division = divisionRepository.findById(dto.getDivisionId())
                .orElseThrow(() -> new ResourceNotFoundException("Division not found with ID: " + dto.getDivisionId()));

        Semester semester = (dto.getSemesterId() != null)
                ? semesterRepository.findById(dto.getSemesterId()).orElse(division.getSemester())
                : division.getSemester();

        FacultyAssignment assignment = facultyAssignmentRepository.findByFacultyIdAndDivisionId(facultyId, division.getId()).orElseGet(() -> {
            FacultyAssignment fa = new FacultyAssignment();
            fa.setFaculty(faculty);
            return fa;
        });

        String facIdNum = dto.getFacultyIdNumber();
        if (facIdNum == null || facIdNum.trim().isEmpty()) {
            facIdNum = assignment.getFacultyIdNumber() != null ? assignment.getFacultyIdNumber() : "FAC" + faculty.getId();
        }
        assignment.setFacultyIdNumber(facIdNum.trim().toUpperCase());
        assignment.setDepartment(dept);
        assignment.setCourse(course);
        assignment.setSemester(semester);
        assignment.setDivision(division);
        if (dto.getDesignation() != null) {
            assignment.setDesignation(dto.getDesignation().trim());
        }

        facultyAssignmentRepository.save(assignment);

        logAudit(adminUser, "FACULTY_CLASS_ASSIGNED", "FacultyAssignment", String.valueOf(faculty.getId()),
                "Assigned class responsibility to faculty " + faculty.getUsername() + ": " + dept.getCode() + " -> " + course.getCourseCode() + " -> Div " + division.getDivisionName());

        return mapToUserDTO(faculty);
    }

    // ========================================================
    // 3. STUDENT STATUS
    // ========================================================

    @Override
    @Transactional
    public void updateStudentStatus(Long studentId, boolean active, User adminUser) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID: " + studentId));

        if (student.getUser() != null) {
            User u = student.getUser();
            u.setStatus(active ? AccountStatus.ACTIVE : AccountStatus.INACTIVE);
            userRepository.save(u);
        }

        logAudit(adminUser, "STUDENT_STATUS_TOGGLED", "Student", String.valueOf(studentId),
                "Admin toggled student " + student.getEnrollmentNumber() + " active status to: " + active);
    }

    // ========================================================
    // 4. ACADEMIC STRUCTURE CRUD
    // ========================================================

    @Override
    @Transactional
    public DepartmentDTO createDepartment(DepartmentCreateUpdateDTO dto, User adminUser) {
        Department dept = new Department();
        dept.setCode(dto.getDepartmentCode().trim().toUpperCase());
        dept.setName(dto.getDepartmentName().trim());
        dept.setDescription(dto.getDescription());

        Department saved = departmentRepository.save(dept);

        logAudit(adminUser, "DEPARTMENT_CREATED", "Department", String.valueOf(saved.getId()),
                "Created department: " + saved.getCode() + " - " + saved.getName());

        return mapDepartment(saved);
    }

    @Override
    @Transactional
    public DepartmentDTO updateDepartment(Long id, DepartmentCreateUpdateDTO dto, User adminUser) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with ID: " + id));

        dept.setCode(dto.getDepartmentCode().trim().toUpperCase());
        dept.setName(dto.getDepartmentName().trim());
        dept.setDescription(dto.getDescription());

        Department saved = departmentRepository.save(dept);

        logAudit(adminUser, "DEPARTMENT_UPDATED", "Department", String.valueOf(saved.getId()),
                "Updated department: " + saved.getCode());

        return mapDepartment(saved);
    }

    @Override
    @Transactional
    public void deleteDepartment(Long id, User adminUser) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with ID: " + id));

        departmentRepository.delete(dept);
        logAudit(adminUser, "DEPARTMENT_DELETED", "Department", String.valueOf(id),
                "Deleted department " + dept.getCode());
    }

    @Override
    @Transactional
    public CourseDTO createCourse(CourseCreateUpdateDTO dto, User adminUser) {
        Department dept = departmentRepository.findById(dto.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with ID: " + dto.getDepartmentId()));

        Course course = new Course();
        course.setDepartment(dept);
        course.setCourseCode(dto.getCourseCode().trim().toUpperCase());
        course.setCourseName(dto.getCourseName().trim());
        course.setTotalSemesters(dto.getTotalSemesters());

        Course saved = courseRepository.save(course);

        logAudit(adminUser, "COURSE_CREATED", "Course", String.valueOf(saved.getId()),
                "Created course: " + saved.getCourseCode() + " (" + saved.getCourseName() + ")");

        return mapCourse(saved);
    }

    @Override
    @Transactional
    public CourseDTO updateCourse(Long id, CourseCreateUpdateDTO dto, User adminUser) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with ID: " + id));

        if (dto.getDepartmentId() != null && !dto.getDepartmentId().equals(course.getDepartment().getId())) {
            Department dept = departmentRepository.findById(dto.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found with ID: " + dto.getDepartmentId()));
            course.setDepartment(dept);
        }

        course.setCourseCode(dto.getCourseCode().trim().toUpperCase());
        course.setCourseName(dto.getCourseName().trim());
        course.setTotalSemesters(dto.getTotalSemesters());

        Course saved = courseRepository.save(course);

        logAudit(adminUser, "COURSE_UPDATED", "Course", String.valueOf(saved.getId()),
                "Updated course: " + saved.getCourseCode());

        return mapCourse(saved);
    }

    @Override
    @Transactional
    public void deleteCourse(Long id, User adminUser) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with ID: " + id));

        courseRepository.delete(course);
        logAudit(adminUser, "COURSE_DELETED", "Course", String.valueOf(id),
                "Deleted course: " + course.getCourseCode());
    }

    @Override
    @Transactional
    public SemesterDTO createSemester(SemesterCreateUpdateDTO dto, User adminUser) {
        Course course = courseRepository.findById(dto.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with ID: " + dto.getCourseId()));

        Semester semester = new Semester();
        semester.setCourse(course);
        semester.setSemesterNumber(dto.getSemesterNumber());
        semester.setAcademicYear(dto.getAcademicYear());
        try {
            semester.setTerm(SemesterTerm.valueOf(dto.getTerm().toUpperCase()));
        } catch (Exception e) {
            semester.setTerm(SemesterTerm.EVEN);
        }

        Semester saved = semesterRepository.save(semester);

        logAudit(adminUser, "SEMESTER_CREATED", "Semester", String.valueOf(saved.getId()),
                "Created semester " + saved.getSemesterNumber() + " for course " + course.getCourseCode());

        return mapSemester(saved);
    }

    @Override
    @Transactional
    public SemesterDTO updateSemester(Long id, SemesterCreateUpdateDTO dto, User adminUser) {
        Semester semester = semesterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Semester not found with ID: " + id));

        semester.setSemesterNumber(dto.getSemesterNumber());
        semester.setAcademicYear(dto.getAcademicYear());
        try {
            semester.setTerm(SemesterTerm.valueOf(dto.getTerm().toUpperCase()));
        } catch (Exception e) {
            semester.setTerm(SemesterTerm.EVEN);
        }

        Semester saved = semesterRepository.save(semester);

        logAudit(adminUser, "SEMESTER_UPDATED", "Semester", String.valueOf(saved.getId()),
                "Updated semester " + saved.getSemesterNumber());

        return mapSemester(saved);
    }

    @Override
    @Transactional
    public void deleteSemester(Long id, User adminUser) {
        Semester semester = semesterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Semester not found with ID: " + id));

        semesterRepository.delete(semester);
        logAudit(adminUser, "SEMESTER_DELETED", "Semester", String.valueOf(id),
                "Deleted semester " + semester.getSemesterNumber());
    }

    @Override
    @Transactional
    public DivisionDTO createDivision(DivisionCreateUpdateDTO dto, User adminUser) {
        Semester semester = semesterRepository.findById(dto.getSemesterId())
                .orElseThrow(() -> new ResourceNotFoundException("Semester not found with ID: " + dto.getSemesterId()));

        Division division = new Division();
        division.setSemester(semester);
        division.setDivisionName(dto.getDivisionName().trim().toUpperCase());

        Division saved = divisionRepository.save(division);

        logAudit(adminUser, "DIVISION_CREATED", "Division", String.valueOf(saved.getId()),
                "Created division " + saved.getDivisionName());

        return mapDivision(saved);
    }

    @Override
    @Transactional
    public DivisionDTO updateDivision(Long id, DivisionCreateUpdateDTO dto, User adminUser) {
        Division division = divisionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Division not found with ID: " + id));

        division.setDivisionName(dto.getDivisionName().trim().toUpperCase());
        Division saved = divisionRepository.save(division);

        logAudit(adminUser, "DIVISION_UPDATED", "Division", String.valueOf(saved.getId()),
                "Updated division " + saved.getDivisionName());

        return mapDivision(saved);
    }

    @Override
    @Transactional
    public void deleteDivision(Long id, User adminUser) {
        Division division = divisionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Division not found with ID: " + id));

        divisionRepository.delete(division);
        logAudit(adminUser, "DIVISION_DELETED", "Division", String.valueOf(id),
                "Deleted division " + division.getDivisionName());
    }

    // ========================================================
    // ACADEMIC GETTERS
    // ========================================================

    @Override
    @Transactional(readOnly = true)
    public List<DepartmentDTO> getAllDepartments() {
        return departmentRepository.findAll().stream()
                .map(this::mapDepartment)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CourseDTO> getAllCourses(Long departmentId) {
        List<Course> courses = (departmentId != null)
                ? courseRepository.findByDepartmentId(departmentId)
                : courseRepository.findAll();
        return courses.stream()
                .map(this::mapCourse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<SemesterDTO> getAllSemesters(Long courseId) {
        List<Semester> semesters = (courseId != null)
                ? semesterRepository.findByCourseId(courseId)
                : semesterRepository.findAll();
        return semesters.stream()
                .map(this::mapSemester)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<DivisionDTO> getAllDivisions(Long semesterId) {
        List<Division> divisions = (semesterId != null)
                ? divisionRepository.findBySemesterId(semesterId)
                : divisionRepository.findAll();
        return divisions.stream()
                .map(this::mapDivision)
                .collect(Collectors.toList());
    }

    // ========================================================
    // 5. AUDIT LOGS / SYSTEM MONITORING
    // ========================================================

    @Override
    @Transactional(readOnly = true)
    public List<AuditLogDTO> getAuditLogs(String action, int limit) {
        List<AuditLog> list;
        if (action != null && !action.trim().isEmpty()) {
            list = auditLogRepository.findByActionOrderByTimestampDesc(action.trim());
        } else {
            list = auditLogRepository.findTop100ByOrderByTimestampDesc();
        }

        if (limit > 0 && list.size() > limit) {
            list = list.subList(0, limit);
        }

        return list.stream().map(al -> {
            String uname = (al.getUser() != null) ? al.getUser().getUsername() : "SYSTEM";
            return new AuditLogDTO(
                    al.getId(),
                    al.getTimestamp(),
                    uname,
                    al.getAction(),
                    al.getEntityName(),
                    al.getEntityId(),
                    al.getDetails()
            );
        }).collect(Collectors.toList());
    }

    // ========================================================
    // 6. SYSTEM SETTINGS
    // ========================================================

    @Override
    public AdminSettingsDTO getSettings() {
        return this.systemSettings;
    }

    @Override
    @Transactional
    public AdminSettingsDTO updateSettings(AdminSettingsDTO dto, User adminUser) {
        if (dto.getAcademicYear() != null) this.systemSettings.setAcademicYear(dto.getAcademicYear());
        if (dto.getActiveSemester() != null) this.systemSettings.setActiveSemester(dto.getActiveSemester());
        if (dto.getInstitutionName() != null) this.systemSettings.setInstitutionName(dto.getInstitutionName());
        if (dto.getSystemName() != null) this.systemSettings.setSystemName(dto.getSystemName());
        if (dto.getMlModelName() != null) this.systemSettings.setMlModelName(dto.getMlModelName());
        if (dto.getMlModelVersion() != null) this.systemSettings.setMlModelVersion(dto.getMlModelVersion());
        if (dto.getHighRiskThreshold() > 0) this.systemSettings.setHighRiskThreshold(dto.getHighRiskThreshold());
        this.systemSettings.setAutoAlertEnabled(dto.isAutoAlertEnabled());
        if (dto.getDeduplicationHours() > 0) this.systemSettings.setDeduplicationHours(dto.getDeduplicationHours());

        logAudit(adminUser, "SYSTEM_SETTINGS_UPDATED", "SystemSettings", "1",
                "Admin updated institutional settings and ML model parameters");

        return this.systemSettings;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getFacultyAssignmentsSummary() {
        Map<String, Object> result = new LinkedHashMap<>();

        List<Department> departments = departmentRepository.findAll();
        List<Division> divisions = divisionRepository.findAll();
        List<FacultyAssignment> allAssignments = facultyAssignmentRepository.findAll();
        long totalStudents = studentRepository.count();
        long totalFaculty = userRepository.countByRoleId(2L); // FACULTY

        // Summary counts
        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalDepartments", departments.size());
        summary.put("totalDivisions", divisions.size());
        summary.put("totalStudents", totalStudents);
        summary.put("totalFaculty", totalFaculty);
        summary.put("totalAssignments", allAssignments.size());
        result.put("summary", summary);

        // Departments list
        List<Map<String, Object>> deptList = departments.stream().map(d -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", d.getId());
            m.put("code", d.getCode());
            m.put("name", d.getName());
            return m;
        }).collect(Collectors.toList());
        result.put("departments", deptList);

        // Divisions list with studentCount, facultyCount, and assignedFaculty
        List<Map<String, Object>> divList = divisions.stream().map(div -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", div.getId());
            m.put("name", div.getDivisionName());
            m.put("roomNumber", div.getRoomNumber());
            if (div.getSemester() != null && div.getSemester().getCourse() != null) {
                Course c = div.getSemester().getCourse();
                m.put("courseName", c.getCourseName());
                m.put("courseCode", c.getCourseCode());
                if (c.getDepartment() != null) {
                    m.put("departmentCode", c.getDepartment().getCode());
                    m.put("departmentName", c.getDepartment().getName());
                }
            }
            long studentCount = studentRepository.countByDivisionId(div.getId());
            m.put("studentCount", studentCount);

            List<FacultyAssignment> divAssignments = allAssignments.stream()
                    .filter(fa -> fa.getDivision() != null && fa.getDivision().getId().equals(div.getId()))
                    .collect(Collectors.toList());
            m.put("facultyCount", divAssignments.size());

            List<Map<String, Object>> assignedFaculty = divAssignments.stream().map(fa -> {
                Map<String, Object> fm = new LinkedHashMap<>();
                fm.put("facultyIdNumber", fa.getFacultyIdNumber());
                fm.put("fullName", fa.getFaculty() != null ? fa.getFaculty().getFullName() : "N/A");
                fm.put("username", fa.getFaculty() != null ? fa.getFaculty().getUsername() : "N/A");
                fm.put("designation", fa.getDesignation());
                return fm;
            }).collect(Collectors.toList());
            m.put("assignedFaculty", assignedFaculty);

            return m;
        }).collect(Collectors.toList());
        result.put("divisions", divList);

        // Faculty assignments grouped by faculty
        Map<String, List<FacultyAssignment>> byFacultyNumber = allAssignments.stream()
                .collect(Collectors.groupingBy(FacultyAssignment::getFacultyIdNumber, LinkedHashMap::new, Collectors.toList()));

        List<Map<String, Object>> facultySummaryList = new ArrayList<>();
        byFacultyNumber.forEach((facIdNum, assigns) -> {
            Map<String, Object> fm = new LinkedHashMap<>();
            fm.put("facultyIdNumber", facIdNum);
            User u = assigns.get(0).getFaculty();
            fm.put("fullName", u != null ? u.getFullName() : "N/A");
            fm.put("username", u != null ? u.getUsername() : "N/A");
            fm.put("email", u != null ? u.getEmail() : "N/A");
            fm.put("designation", assigns.get(0).getDesignation());
            List<Map<String, Object>> classes = assigns.stream().map(fa -> {
                Map<String, Object> cm = new LinkedHashMap<>();
                cm.put("departmentCode", fa.getDepartment() != null ? fa.getDepartment().getCode() : "N/A");
                cm.put("divisionName", fa.getDivision() != null ? fa.getDivision().getDivisionName() : "N/A");
                cm.put("courseName", fa.getCourse() != null ? fa.getCourse().getCourseName() : "N/A");
                return cm;
            }).collect(Collectors.toList());
            fm.put("assignedClasses", classes);
            facultySummaryList.add(fm);
        });
        result.put("facultyAssignments", facultySummaryList);

        return result;
    }

    // ========================================================
    // FACULTY SUBJECT ASSIGNMENTS (SUBJECT-LEVEL TEACHING MODEL)
    // ========================================================

    @Override
    @Transactional(readOnly = true)
    public List<FacultySubjectAssignmentDTO> getAllFacultySubjectAssignments(Long facultyId, Long divisionId, Long subjectId) {
        List<FacultySubjectAssignment> list;
        if (facultyId != null) {
            list = facultySubjectAssignmentRepository.findByFacultyId(facultyId);
        } else if (divisionId != null) {
            list = facultySubjectAssignmentRepository.findByDivisionId(divisionId);
        } else if (subjectId != null) {
            list = facultySubjectAssignmentRepository.findBySubjectId(subjectId);
        } else {
            list = facultySubjectAssignmentRepository.findAll();
        }
        return list.stream().map(this::mapToSubjectAssignmentDTO).collect(Collectors.toList());
    }

    @Override
    public FacultySubjectAssignmentDTO createFacultySubjectAssignment(FacultySubjectAssignmentDTO dto, User adminUser) {
        User faculty = userRepository.findById(dto.getFacultyId())
                .orElseThrow(() -> new ResourceNotFoundException("Faculty User", "id", dto.getFacultyId()));
        Course course = courseRepository.findById(dto.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", dto.getCourseId()));
        Department department = course.getDepartment();
        if (department == null && dto.getDepartmentId() != null) {
            department = departmentRepository.findById(dto.getDepartmentId()).orElse(null);
        }
        Division division = divisionRepository.findById(dto.getDivisionId())
                .orElseThrow(() -> new ResourceNotFoundException("Division", "id", dto.getDivisionId()));
        Semester semester = semesterRepository.findById(dto.getSemesterId())
                .orElseThrow(() -> new ResourceNotFoundException("Semester", "id", dto.getSemesterId()));
        Subject subject = subjectRepository.findById(dto.getSubjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Subject", "id", dto.getSubjectId()));

        Optional<FacultySubjectAssignment> existing = facultySubjectAssignmentRepository
                .findByFacultyIdAndDivisionIdAndSubjectId(faculty.getId(), division.getId(), subject.getId());
        if (existing.isPresent()) {
            throw new IllegalArgumentException("Assignment already exists for this faculty, division, and subject.");
        }

        FacultySubjectAssignment assignment = new FacultySubjectAssignment(
                faculty,
                dto.getFacultyIdNumber() != null ? dto.getFacultyIdNumber() : faculty.getUsername(),
                department,
                course,
                semester,
                division,
                subject,
                dto.getAcademicYear() != null ? dto.getAcademicYear() : "2026-2027"
        );
        FacultySubjectAssignment saved = facultySubjectAssignmentRepository.save(assignment);
        logAudit(adminUser, "CREATE_SUBJECT_ASSIGNMENT", "FacultySubjectAssignment", String.valueOf(saved.getId()),
                "Assigned " + faculty.getUsername() + " to " + subject.getSubjectCode() + " in Div " + division.getDivisionName());
        return mapToSubjectAssignmentDTO(saved);
    }

    @Override
    public FacultySubjectAssignmentDTO updateFacultySubjectAssignment(Long id, FacultySubjectAssignmentDTO dto, User adminUser) {
        FacultySubjectAssignment assignment = facultySubjectAssignmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("FacultySubjectAssignment", "id", id));

        if (dto.getFacultyId() != null) {
            User faculty = userRepository.findById(dto.getFacultyId())
                    .orElseThrow(() -> new ResourceNotFoundException("Faculty User", "id", dto.getFacultyId()));
            assignment.setFaculty(faculty);
        }
        if (dto.getCourseId() != null) {
            Course course = courseRepository.findById(dto.getCourseId())
                    .orElseThrow(() -> new ResourceNotFoundException("Course", "id", dto.getCourseId()));
            assignment.setCourse(course);
            if (course.getDepartment() != null) assignment.setDepartment(course.getDepartment());
        }
        if (dto.getDivisionId() != null) {
            Division division = divisionRepository.findById(dto.getDivisionId())
                    .orElseThrow(() -> new ResourceNotFoundException("Division", "id", dto.getDivisionId()));
            assignment.setDivision(division);
        }
        if (dto.getSemesterId() != null) {
            Semester semester = semesterRepository.findById(dto.getSemesterId())
                    .orElseThrow(() -> new ResourceNotFoundException("Semester", "id", dto.getSemesterId()));
            assignment.setSemester(semester);
        }
        if (dto.getSubjectId() != null) {
            Subject subject = subjectRepository.findById(dto.getSubjectId())
                    .orElseThrow(() -> new ResourceNotFoundException("Subject", "id", dto.getSubjectId()));
            assignment.setSubject(subject);
        }
        if (dto.getAcademicYear() != null) {
            assignment.setAcademicYear(dto.getAcademicYear());
        }

        FacultySubjectAssignment updated = facultySubjectAssignmentRepository.save(assignment);
        logAudit(adminUser, "UPDATE_SUBJECT_ASSIGNMENT", "FacultySubjectAssignment", String.valueOf(updated.getId()),
                "Updated assignment ID " + id);
        return mapToSubjectAssignmentDTO(updated);
    }

    @Override
    public void deleteFacultySubjectAssignment(Long id, User adminUser) {
        FacultySubjectAssignment assignment = facultySubjectAssignmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("FacultySubjectAssignment", "id", id));
        facultySubjectAssignmentRepository.delete(assignment);
        logAudit(adminUser, "DELETE_SUBJECT_ASSIGNMENT", "FacultySubjectAssignment", String.valueOf(id),
                "Removed subject assignment ID " + id);
    }

    private FacultySubjectAssignmentDTO mapToSubjectAssignmentDTO(FacultySubjectAssignment fsa) {
        FacultySubjectAssignmentDTO dto = new FacultySubjectAssignmentDTO();
        dto.setId(fsa.getId());
        if (fsa.getFaculty() != null) {
            dto.setFacultyId(fsa.getFaculty().getId());
            dto.setFacultyName(fsa.getFaculty().getFullName());
            dto.setFacultyIdNumber(fsa.getFacultyIdNumber() != null ? fsa.getFacultyIdNumber() : fsa.getFaculty().getUsername());
        }
        if (fsa.getDepartment() != null) {
            dto.setDepartmentId(fsa.getDepartment().getId());
            dto.setDepartmentName(fsa.getDepartment().getName());
            dto.setDepartmentCode(fsa.getDepartment().getCode());
        }
        if (fsa.getCourse() != null) {
            dto.setCourseId(fsa.getCourse().getId());
            dto.setCourseName(fsa.getCourse().getCourseName());
            dto.setCourseCode(fsa.getCourse().getCourseCode());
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
        }
        dto.setAcademicYear(fsa.getAcademicYear());
        return dto;
    }

    // ========================================================
    // HELPERS & MAPPERS
    // ========================================================

    private void logAudit(User user, String action, String entityName, String entityId, String details) {
        try {
            AuditLog al = new AuditLog();
            al.setUser(user);
            al.setAction(action);
            al.setEntityName(entityName);
            al.setEntityId(entityId);
            al.setDetails(details);
            auditLogRepository.save(al);
        } catch (Exception e) {
            logger.warn("Could not save audit log: {}", e.getMessage());
        }
    }

    private UserManagementDTO mapToUserDTO(User u) {
        UserManagementDTO dto = new UserManagementDTO();
        dto.setId(u.getId());
        dto.setUsername(u.getUsername());
        dto.setEmail(u.getEmail());
        dto.setFullName(u.getFullName());
        dto.setRole(u.getRole() != null ? u.getRole().getName().name() : "STUDENT");
        dto.setStatus(u.getStatus() != null ? u.getStatus().name() : "ACTIVE");
        dto.setPhoneNumber(u.getPhoneNumber());
        dto.setLastLogin(u.getLastLogin());
        dto.setCreatedAt(u.getCreatedAt());

        if (u.getRole() != null && u.getRole().getName() == RoleType.FACULTY) {
            List<FacultyAssignment> assignments = facultyAssignmentRepository.findByFacultyId(u.getId());
            List<Map<String, Object>> assignmentMaps = new ArrayList<>();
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
                    map.put("divisionId", fa.getDivision().getId());
                    map.put("divisionName", fa.getDivision().getDivisionName());
                }
                assignmentMaps.add(map);
            }
            dto.setAssignments(assignmentMaps);

            if (!assignments.isEmpty()) {
                FacultyAssignment first = assignments.get(0);
                dto.setFacultyIdNumber(first.getFacultyIdNumber());
                dto.setDesignation(first.getDesignation());
                if (first.getDepartment() != null) {
                    dto.setAssignedDepartmentId(first.getDepartment().getId());
                    dto.setAssignedDepartmentName(assignments.stream().map(a -> a.getDepartment().getName()).distinct().collect(Collectors.joining(", ")));
                }
                if (first.getCourse() != null) {
                    dto.setAssignedCourseId(first.getCourse().getId());
                    dto.setAssignedCourseName(assignments.stream().map(a -> a.getCourse().getCourseName()).distinct().collect(Collectors.joining(", ")));
                }
                if (first.getDivision() != null) {
                    dto.setAssignedDivisionId(first.getDivision().getId());
                    dto.setAssignedDivisionName(assignments.stream().map(a -> a.getDivision().getDivisionName()).distinct().collect(Collectors.joining(" & ")));
                }
            }
        }

        return dto;
    }

    private DepartmentDTO mapDepartment(Department d) {
        DepartmentDTO dto = new DepartmentDTO();
        dto.setId(d.getId());
        dto.setCode(d.getCode());
        dto.setName(d.getName());
        dto.setDescription(d.getDescription());
        return dto;
    }

    private CourseDTO mapCourse(Course c) {
        CourseDTO dto = new CourseDTO();
        dto.setId(c.getId());
        dto.setCourseCode(c.getCourseCode());
        dto.setCourseName(c.getCourseName());
        dto.setDepartmentId(c.getDepartment() != null ? c.getDepartment().getId() : null);
        dto.setDepartmentName(c.getDepartment() != null ? c.getDepartment().getName() : null);
        dto.setTotalSemesters(c.getTotalSemesters());
        return dto;
    }

    private SemesterDTO mapSemester(Semester s) {
        SemesterDTO dto = new SemesterDTO();
        dto.setId(s.getId());
        dto.setSemesterNumber(s.getSemesterNumber());
        dto.setAcademicYear(s.getAcademicYear());
        dto.setTerm(s.getTerm() != null ? s.getTerm().name() : "EVEN");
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
        if (s.getId() != null && subjectRepository != null) {
            List<Subject> subjects = subjectRepository.findBySemesterId(s.getId());
            dto.setCourseCount(subjects.size());
            dto.setSubjectCount(subjects.size());
            dto.setSubjects(subjects.stream().map(sub -> new SubjectDTO(
                    sub.getId(),
                    s.getId(),
                    s.getSemesterNumber(),
                    dto.getCourseName(),
                    dto.getCourseCode(),
                    dto.getDepartmentName(),
                    sub.getSubjectCode(),
                    sub.getSubjectName(),
                    sub.getCredits(),
                    sub.getCategory() != null ? sub.getCategory() : "Major",
                    sub.getElectiveGroup(),
                    sub.getIsPractical()
            )).collect(Collectors.toList()));
        }
        return dto;
    }

    private DivisionDTO mapDivision(Division d) {
        DivisionDTO dto = new DivisionDTO();
        dto.setId(d.getId());
        dto.setDivisionName(d.getDivisionName());
        dto.setRoomNumber(d.getRoomNumber());
        if (d.getSemester() != null) {
            Semester sem = d.getSemester();
            dto.setSemesterId(sem.getId());
            dto.setSemesterNumber(sem.getSemesterNumber());
            if (sem.getCourse() != null) {
                dto.setCourseName(sem.getCourse().getCourseName());
                dto.setCourseCode(sem.getCourse().getCourseCode());
            }
        }
        return dto;
    }
}
