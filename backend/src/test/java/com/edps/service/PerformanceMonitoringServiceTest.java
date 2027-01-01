package com.edps.service;

import com.edps.dto.performance.PerformanceMonthlyDTO;
import com.edps.entity.*;
import com.edps.repository.*;
import com.edps.service.impl.PerformanceMonitoringServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class PerformanceMonitoringServiceTest {

    @Mock private StudentRepository studentRepository;
    @Mock private AttendanceRecordRepository attendanceRecordRepository;
    @Mock private SemesterResultRepository semesterResultRepository;
    @Mock private DepartmentRepository departmentRepository;
    @Mock private DivisionRepository divisionRepository;
    @Mock private SemesterRepository semesterRepository;
    @Mock private UserRepository userRepository;
    @Mock private FacultyAssignmentRepository facultyAssignmentRepository;

    @InjectMocks
    private PerformanceMonitoringServiceImpl service;

    @BeforeEach
    void setAdmin() {
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("admin", "pass",
                        Collections.singletonList(new SimpleGrantedAuthority("ROLE_ADMIN"))));
    }

    @Test
    void getMonthlyPerformance_returnsAttendanceAndCgpa() {
        Department dept = new Department(); dept.setId(1L); dept.setCode("CS"); dept.setName("CSE");
        Division div = new Division(); div.setId(1L); div.setDivisionName("A");
        Semester sem = new Semester(); sem.setId(1L); sem.setSemesterNumber(1); sem.setAcademicYear("2026-27");
        Student s = new Student();
        s.setId(10L); s.setFirstName("John"); s.setLastName("Doe"); s.setRollNumber("CS-A-01");
        s.setDepartment(dept); s.setDivision(div); s.setCurrentSemester(sem);

        AttendanceRecord ar = new AttendanceRecord();
        ar.setStudent(s); ar.setRecordMonth("August 2026"); ar.setAttendancePercentage(new BigDecimal("90.00"));

        SemesterResult sr = new SemesterResult();
        sr.setStudent(s); sr.setSemester(sem); sr.setCgpa(new BigDecimal("8.50"));
        sr.setCreatedAt(LocalDateTime.now());

        when(studentRepository.findAll()).thenReturn(Collections.singletonList(s));
        when(attendanceRecordRepository.findByStudentIdIn(anyCollection())).thenReturn(Collections.singletonList(ar));
        when(semesterResultRepository.findByStudentIdIn(anyCollection())).thenReturn(Collections.singletonList(sr));

        List<PerformanceMonthlyDTO> result = service.getMonthlyPerformance(null, null, null, null, null);
        assertEquals(1, result.size());
        PerformanceMonthlyDTO dto = result.get(0);
        assertEquals(new BigDecimal("90.00"), dto.getAttendancePercentage());
        assertEquals(new BigDecimal("8.50"), dto.getCgpa());
        assertEquals("John Doe", dto.getStudentName());
    }

    @Test
    void getMonthlyPerformance_nullValuesAreDistinctFromZero() {
        Department dept = new Department(); dept.setId(1L);
        Division div = new Division(); div.setId(1L); div.setDivisionName("A");
        Semester sem = new Semester(); sem.setId(1L); sem.setSemesterNumber(1); sem.setAcademicYear("2026-27");
        Student s = new Student();
        s.setId(11L); s.setFirstName("Jane"); s.setLastName("Doe"); s.setRollNumber("CS-A-02");
        s.setDepartment(dept); s.setDivision(div); s.setCurrentSemester(sem);

        when(studentRepository.findAll()).thenReturn(Collections.singletonList(s));
        when(attendanceRecordRepository.findByStudentIdIn(anyCollection())).thenReturn(Collections.emptyList());
        when(semesterResultRepository.findByStudentIdIn(anyCollection())).thenReturn(Collections.emptyList());

        List<PerformanceMonthlyDTO> result = service.getMonthlyPerformance(null, null, null, null, null);
        assertEquals(1, result.size());
        assertNull(result.get(0).getAttendancePercentage(), "unavailable attendance must be null, not zero");
        assertNull(result.get(0).getCgpa(), "unavailable cgpa must be null, not zero");
    }
}
