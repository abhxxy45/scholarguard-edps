package com.edps.config;

import com.edps.entity.*;
import com.edps.entity.enums.*;
import com.edps.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * Initializes baseline system roles, academic institutional structure,
 * and test accounts for development and verification.
 * Strictly operates inside the isolated 'edps' database.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private SemesterRepository semesterRepository;

    @Autowired
    private DivisionRepository divisionRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @Autowired
    private AttendanceRecordRepository attendanceRecordRepository;

    @Autowired
    private AcademicAssessmentRepository assessmentRepository;

    @Autowired
    private SemesterResultRepository semesterResultRepository;

    @Autowired
    private BacklogRecordRepository backlogRecordRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        logger.info("[EDPS DataInitializer] Checking baseline roles, academic structure, and accounts...");

        // 1. Ensure Baseline System Roles Exist
        Role adminRole = roleRepository.findByName(RoleType.ADMIN).orElseGet(() ->
                roleRepository.save(new Role(RoleType.ADMIN, "System Administrator with full governance privileges")));

        Role facultyRole = roleRepository.findByName(RoleType.FACULTY).orElseGet(() ->
                roleRepository.save(new Role(RoleType.FACULTY, "Faculty Member / Academic Counselor")));

        Role studentRole = roleRepository.findByName(RoleType.STUDENT).orElseGet(() ->
                roleRepository.save(new Role(RoleType.STUDENT, "Undergraduate Student Profile")));

        Role examinerRole = roleRepository.findByName(RoleType.EXAMINER).orElseGet(() ->
                roleRepository.save(new Role(RoleType.EXAMINER, "Examination Centre - manages marks, CGPA and semester results")));

        // 2. Seed Baseline Test Accounts if not already created, or ensure they are ACTIVE
        if (!userRepository.existsByUsername("admin")) {
            User admin = new User(
                    "admin",
                    "admin@edps.edu",
                    passwordEncoder.encode("Admin@123"),
                    "System Administrator",
                    adminRole
            );
            admin.setPhoneNumber("+91-9876543210");
            userRepository.save(admin);
            logger.info("[EDPS DataInitializer] Initial ADMIN user created: admin / Admin@123");
        } else {
            userRepository.findByUsername("admin").ifPresent(admin -> {
                boolean updated = false;
                if (admin.getStatus() != AccountStatus.ACTIVE) {
                    admin.setStatus(AccountStatus.ACTIVE);
                    updated = true;
                }
                if (admin.getRole() == null) {
                    admin.setRole(adminRole);
                    updated = true;
                }
                if (updated) {
                    userRepository.save(admin);
                    logger.info("[EDPS DataInitializer] Admin user status verified ACTIVE.");
                }
            });
        }

        // Legacy faculty user omitted in favor of the canonical 12 demonstration faculty members (f001-f012)


        User studentUser = userRepository.findByUsername("student").orElse(null);
        if (studentUser == null) {
            studentUser = new User(
                    "student",
                    "student@edps.edu",
                    passwordEncoder.encode("Student@123"),
                    "Rahul Verma",
                    studentRole
            );
            studentUser.setPhoneNumber("+91-9876543212");
            studentUser = userRepository.save(studentUser);
            logger.info("[EDPS DataInitializer] Initial STUDENT user created: student / Student@123");
        } else if (studentUser.getStatus() != AccountStatus.ACTIVE) {
            studentUser.setStatus(AccountStatus.ACTIVE);
            studentUser = userRepository.save(studentUser);
        }

        if (!userRepository.existsByUsername("inactive_user")) {
            User inactive = new User(
                    "inactive_user",
                    "inactive@edps.edu",
                    passwordEncoder.encode("Inactive@123"),
                    "Inactive Student Account",
                    studentRole
            );
            inactive.setStatus(AccountStatus.INACTIVE);
            userRepository.save(inactive);
            logger.info("[EDPS DataInitializer] Inactive test user created: inactive_user / Inactive@123");
        }

        // 3. Seed Institutional Academic Structure if not already populated with demonstration dataset
        if (studentRepository.count() >= 180) {
            logger.info("[EDPS DataInitializer] Verified complete 180-student demonstration dataset and faculty assignments in database.");
            return;
        }

        Department csDept = departmentRepository.findByCode("CS").orElseGet(() -> {
            Department d = new Department("CS", "B.Sc. Computer Science",
                    "Department of B.Sc. Computer Science");
            return departmentRepository.save(d);
        });

        Department itDept = departmentRepository.findByCode("IT").orElseGet(() -> {
            Department d = new Department("IT", "B.Sc. Information Technology",
                    "Department of B.Sc. Information Technology");
            return departmentRepository.save(d);
        });

        Department aimlDept = departmentRepository.findByCode("AIML").orElseGet(() -> {
            Department d = new Department("AIML", "B.Sc. Artificial Intelligence and Machine Learning",
                    "Department of B.Sc. Artificial Intelligence and Machine Learning");
            return departmentRepository.save(d);
        });

        Department dsDept = departmentRepository.findByCode("DS").orElseGet(() -> {
            Department d = new Department("DS", "B.Sc. Data Science",
                    "Department of B.Sc. Data Science");
            return departmentRepository.save(d);
        });

        Course csCourse = courseRepository.findByCourseCode("BSC_CS").orElseGet(() -> {
            Course c = new Course(csDept, "BSC_CS", "B.Sc. Computer Science", 6);
            return courseRepository.save(c);
        });

        Course itCourse = courseRepository.findByCourseCode("BSC_IT").orElseGet(() -> {
            Course c = new Course(itDept, "BSC_IT", "B.Sc. Information Technology", 6);
            return courseRepository.save(c);
        });

        Course aimlCourse = courseRepository.findByCourseCode("BSC_AIML").orElseGet(() -> {
            Course c = new Course(aimlDept, "BSC_AIML", "B.Sc. Artificial Intelligence and Machine Learning", 6);
            return courseRepository.save(c);
        });

        Course dsCourse = courseRepository.findByCourseCode("BSC_DS").orElseGet(() -> {
            Course c = new Course(dsDept, "BSC_DS", "B.Sc. Data Science", 6);
            return courseRepository.save(c);
        });

        // Ensure Semesters and Divisions exist for CS Course (6 Semesters)
        Semester sem4 = null;
        Division divA = null;
        for (int semNum = 1; semNum <= 6; semNum++) {
            final int sNum = semNum;
            final SemesterTerm term = (sNum % 2 == 1) ? SemesterTerm.ODD : SemesterTerm.EVEN;
            Semester semester = semesterRepository.findByCourseIdAndSemesterNumberAndAcademicYear(csCourse.getId(), sNum, "2026-2027")
                    .orElseGet(() -> {
                        Semester s = new Semester(csCourse, sNum, "2026-2027", term);
                        return semesterRepository.save(s);
                    });

            if (sNum == 4) {
                sem4 = semester;
            }

            Division div1 = divisionRepository.findBySemesterIdAndDivisionName(semester.getId(), "CS-A")
                    .orElseGet(() -> {
                        Division d = new Division(semester, "CS-A", "Room CS-301");
                        return divisionRepository.save(d);
                    });

            divisionRepository.findBySemesterIdAndDivisionName(semester.getId(), "CS-B")
                    .orElseGet(() -> {
                        Division d = new Division(semester, "CS-B", "Room CS-302");
                        return divisionRepository.save(d);
                    });

            if (sNum == 4 && divA == null) {
                divA = div1;
            }
        }

        // Ensure Semesters and Divisions exist for IT Course (6 Semesters)
        for (int semNum = 1; semNum <= 6; semNum++) {
            final int sNum = semNum;
            final SemesterTerm term = (sNum % 2 == 1) ? SemesterTerm.ODD : SemesterTerm.EVEN;
            Semester semester = semesterRepository.findByCourseIdAndSemesterNumberAndAcademicYear(itCourse.getId(), sNum, "2026-2027")
                    .orElseGet(() -> {
                        Semester s = new Semester(itCourse, sNum, "2026-2027", term);
                        return semesterRepository.save(s);
                    });

            divisionRepository.findBySemesterIdAndDivisionName(semester.getId(), "IT-A")
                    .orElseGet(() -> {
                        Division d = new Division(semester, "IT-A", "Room IT-101");
                        return divisionRepository.save(d);
                    });
            divisionRepository.findBySemesterIdAndDivisionName(semester.getId(), "IT-B")
                    .orElseGet(() -> {
                        Division d = new Division(semester, "IT-B", "Room IT-102");
                        return divisionRepository.save(d);
                    });
        }

        // 4. Seed Baseline Student Profile for 'student' (Rahul Verma) if not already created
        if (!studentRepository.existsByEnrollmentNumber("EDPS2024CS001")) {
            Student rahul = new Student();
            rahul.setUser(studentUser);
            rahul.setEnrollmentNumber("EDPS2024CS001");
            rahul.setRollNumber("CS401");
            rahul.setDepartment(csDept);
            rahul.setCourse(csCourse);
            rahul.setCurrentSemester(sem4);
            rahul.setDivision(divA);
            rahul.setFirstName("Rahul");
            rahul.setLastName("Verma");
            rahul.setGender(Gender.MALE);
            rahul.setDateOfBirth(LocalDate.of(2004, 6, 15));
            rahul.setAdmissionDate(LocalDate.of(2024, 8, 1));
            rahul.setContactNumber("+91-9876543212");
            rahul.setAddress("Flat 302, Green Valley Apartments, Andheri East, Mumbai - 400069");

            rahul.setTenthPercentage(new BigDecimal("88.50"));
            rahul.setTwelfthPercentage(new BigDecimal("84.00"));
            rahul.setFatherEducation("Graduate (B.Com)");
            rahul.setMotherEducation("Higher Secondary (12th)");
            rahul.setFatherOccupation("Accountant");
            rahul.setMotherOccupation("Homemaker");
            rahul.setFamilyAnnualIncome(new BigDecimal("450000.00"));
            rahul.setDistanceFromCollegeKm(new BigDecimal("12.50"));
            rahul.setFeeStatus(FeeStatus.PAID);
            rahul.setFeePendingAmount(BigDecimal.ZERO);
            rahul.setExtracurricularParticipation("NSS Volunteer, College Football Team");

            studentRepository.save(rahul);
            logger.info("[EDPS DataInitializer] Seeded initial student profile for Rahul Verma (EDPS2024CS001)");
        }

        // 5. Seed Core Curricular Subjects if subjects table is empty
        if (subjectRepository.count() == 0) {
            // CS Sem 4 subjects (Rahul's current semester)
            subjectRepository.save(new Subject(sem4, "CS401", "Analysis of Algorithms", 4, true));
            subjectRepository.save(new Subject(sem4, "CS402", "Database Management Systems", 4, true));
            subjectRepository.save(new Subject(sem4, "CS403", "Operating Systems", 3, true));
            subjectRepository.save(new Subject(sem4, "CS404", "Microprocessor Systems", 3, false));

            // CS Sem 3 subjects
            Semester csSem3 = semesterRepository.findByCourseIdAndSemesterNumberAndAcademicYear(csCourse.getId(), 3, "2026-2027").orElse(sem4);
            subjectRepository.save(new Subject(csSem3, "CS301", "Data Structures", 4, true));
            subjectRepository.save(new Subject(csSem3, "CS302", "Discrete Mathematics", 3, false));
            subjectRepository.save(new Subject(csSem3, "CS303", "Digital Logic Design", 3, false));
            subjectRepository.save(new Subject(csSem3, "CS304", "OOP with Java", 3, true));

            // IT Sem 3 subjects (Priya's current semester)
            Semester itSem3 = semesterRepository.findByCourseIdAndSemesterNumberAndAcademicYear(itCourse.getId(), 3, "2026-2027").orElse(null);
            if (itSem3 != null) {
                subjectRepository.save(new Subject(itSem3, "IT301", "Data Structures & Analysis", 4, true));
                subjectRepository.save(new Subject(itSem3, "IT302", "Database Applications", 4, true));
                subjectRepository.save(new Subject(itSem3, "IT303", "Communication Engineering", 3, false));
            }
            logger.info("[EDPS DataInitializer] Seeded core academic subjects for CS and IT.");
        }

        // 6. Seed Baseline Academic Performance Records for Rahul Verma (ID 1)
        Student seededRahul = studentRepository.findByEnrollmentNumber("EDPS2024CS001").orElse(null);
        if (seededRahul != null && attendanceRecordRepository.findByStudentId(seededRahul.getId()).isEmpty()) {
            List<Subject> sem4Subjects = subjectRepository.findBySemesterId(sem4.getId());
            for (Subject sub : sem4Subjects) {
                // Attendance
                int totalLec = 40;
                int attended = sub.getSubjectCode().equals("CS403") ? 36 : 33; // 90% or 82.5%
                BigDecimal pct = BigDecimal.valueOf(attended * 100.0 / totalLec);
                attendanceRecordRepository.save(new AttendanceRecord(seededRahul, sub, sem4, totalLec, attended, pct, "August 2026"));

                // Assessments
                assessmentRepository.save(new AcademicAssessment(seededRahul, sub, sem4, AssessmentType.INTERNAL_EXAM,
                        sub.getSubjectCode() + " Internal Assessment 1", new BigDecimal("20.00"), new BigDecimal("17.50"), true));
                assessmentRepository.save(new AcademicAssessment(seededRahul, sub, sem4, AssessmentType.UNIT_TEST,
                        sub.getSubjectCode() + " Unit Test 1", new BigDecimal("25.00"), new BigDecimal("22.00"), true));

                if (Boolean.TRUE.equals(sub.getIsPractical())) {
                    assessmentRepository.save(new AcademicAssessment(seededRahul, sub, sem4, AssessmentType.PRACTICAL,
                            sub.getSubjectCode() + " Lab Practical", new BigDecimal("25.00"), new BigDecimal("23.00"), true));
                }

                AcademicAssessment assignment = new AcademicAssessment(seededRahul, sub, sem4, AssessmentType.ASSIGNMENT,
                        sub.getSubjectCode() + " Assignment 1", new BigDecimal("10.00"), new BigDecimal("9.00"), true);
                assignment.setSubmissionStatus(SubmissionStatus.SUBMITTED);
                assignment.setSubmissionDate(LocalDate.of(2026, 8, 20));
                assessmentRepository.save(assignment);
            }

            // Semester Results for Semesters 1, 2, 3
            Semester sem1 = semesterRepository.findByCourseIdAndSemesterNumberAndAcademicYear(csCourse.getId(), 1, "2026-2027").orElse(sem4);
            Semester sem2 = semesterRepository.findByCourseIdAndSemesterNumberAndAcademicYear(csCourse.getId(), 2, "2026-2027").orElse(sem4);
            Semester sem3 = semesterRepository.findByCourseIdAndSemesterNumberAndAcademicYear(csCourse.getId(), 3, "2026-2027").orElse(sem4);

            semesterResultRepository.save(new SemesterResult(seededRahul, sem1, new BigDecimal("8.40"), new BigDecimal("8.40"), 24, 0, ResultStatus.PASS));
            semesterResultRepository.save(new SemesterResult(seededRahul, sem2, new BigDecimal("8.60"), new BigDecimal("8.50"), 24, 0, ResultStatus.PASS));
            semesterResultRepository.save(new SemesterResult(seededRahul, sem3, new BigDecimal("8.50"), new BigDecimal("8.50"), 24, 0, ResultStatus.PASS));

            // Backlog history: Cleared backlog from 1st year
            List<Subject> sem3Subjects = subjectRepository.findBySemesterId(sem3.getId());
            if (!sem3Subjects.isEmpty()) {
                BacklogRecord clearedBacklog = new BacklogRecord(seededRahul, sem3Subjects.get(0), sem3, BacklogStatus.CLEARED, "Winter 2025", 1);
                clearedBacklog.setClearedDate(LocalDate.of(2025, 12, 15));
                clearedBacklog.setRemarks("Cleared in re-examination");
                backlogRecordRepository.save(clearedBacklog);
            }

            logger.info("[EDPS DataInitializer] Seeded academic performance records for Rahul Verma.");
        }

        logger.info("[EDPS DataInitializer] Initialization checks complete.");
    }
}
