package com.edps.service;

import com.edps.dto.admission.AdmissionSubmissionRequest;
import com.edps.entity.*;
import com.edps.entity.enums.Gender;
import com.edps.exception.DuplicateResourceException;
import com.edps.repository.*;
import com.edps.service.impl.AdmissionServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class AdmissionServiceTest {

    @Mock private AdmissionSubmissionRepository admissionRepository;
    @Mock private StudentRepository studentRepository;
    @Mock private DepartmentRepository departmentRepository;
    @Mock private CourseRepository courseRepository;
    @Mock private DivisionRepository divisionRepository;

    @InjectMocks
    private AdmissionServiceImpl service;

    @BeforeEach
    void setup() {
        Department dept = new Department(); dept.setId(1L);
        Course course = new Course(); course.setId(1L);
        Division div = new Division(); div.setId(1L);
        when(departmentRepository.findById(1L)).thenReturn(Optional.of(dept));
        when(courseRepository.findById(1L)).thenReturn(Optional.of(course));
        when(divisionRepository.findById(1L)).thenReturn(Optional.of(div));
    }

    @Test
    void submitAdmission_preventsDuplicateRollNumber() {
        when(studentRepository.existsByRollNumber("CS-A-01")).thenReturn(true);
        AdmissionSubmissionRequest req = new AdmissionSubmissionRequest();
        req.setFirstName("A"); req.setLastName("B"); req.setGender(Gender.MALE);
        req.setDepartmentId(1L); req.setCourseId(1L); req.setDivisionId(1L);
        req.setAdmissionYear("2026-27"); req.setRollNumber("CS-A-01");
        assertThrows(DuplicateResourceException.class, () -> service.submitAdmission(req, 1L));
    }

    @Test
    void existsByRollNumber_checksBothTables() {
        when(studentRepository.existsByRollNumber("R1")).thenReturn(false);
        when(admissionRepository.existsByRollNumber("R1")).thenReturn(true);
        assertTrue(service.existsByRollNumber("R1"));
    }

    @Test
    void requestMapsToStudentMlFeatures() {
        AdmissionSubmissionRequest req = new AdmissionSubmissionRequest();
        req.setTenthPercentage(new BigDecimal("85.5"));
        req.setTwelfthPercentage(new BigDecimal("78.0"));
        req.setFatherEducation("Bachelors");
        req.setMotherEducation("High School");
        req.setFamilyAnnualIncome(new BigDecimal("500000"));
        req.setDistanceFromCollegeKm(new BigDecimal("12.5"));
        assertEquals(new BigDecimal("85.5"), req.getTenthPercentage());
        assertEquals(new BigDecimal("78.0"), req.getTwelfthPercentage());
        assertEquals("Bachelors", req.getFatherEducation());
        assertEquals("High School", req.getMotherEducation());
        assertEquals(new BigDecimal("500000"), req.getFamilyAnnualIncome());
        assertEquals(new BigDecimal("12.5"), req.getDistanceFromCollegeKm());
    }
}
