package com.edps.service;

import com.edps.dto.examiner.ExaminationRecordRequest;
import com.edps.entity.*;
import com.edps.entity.enums.ExaminationType;
import com.edps.entity.enums.ResultStatus;
import com.edps.exception.DuplicateResourceException;
import com.edps.repository.*;
import com.edps.service.impl.ExaminationRecordServiceImpl;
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
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class ExaminationRecordServiceTest {

    @Mock private ExaminationRecordRepository examRepository;
    @Mock private StudentRepository studentRepository;
    @Mock private SemesterRepository semesterRepository;
    @Mock private SubjectRepository subjectRepository;
    @Mock private UserRepository userRepository;
    @Mock private AuditLogRepository auditLogRepository;

    @InjectMocks
    private ExaminationRecordServiceImpl service;

    @BeforeEach
    void setExaminer() {
        User u = new User(); u.setId(100L); u.setUsername("examiner");
        Role r = new Role(); r.setName(com.edps.entity.enums.RoleType.EXAMINER); u.setRole(r);
        when(userRepository.findById(100L)).thenReturn(Optional.of(u));
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("examiner", "pass",
                        Collections.singletonList(new SimpleGrantedAuthority("ROLE_EXAMINER"))));
    }

    @Test
    void createRecord_preventsDuplicateAndValidatesMarks() {
        Student s = new Student(); s.setId(1L); s.setRollNumber("CS-A-01");
        Semester sem = new Semester(); sem.setId(1L); sem.setSemesterNumber(1); sem.setAcademicYear("2026-27");
        Subject sub = new Subject(); sub.setId(1L); sub.setSemester(sem);

        ExaminationRecordRequest req = new ExaminationRecordRequest();
        req.setStudentId(1L); req.setSemesterId(1L); req.setSubjectId(1L);
        req.setExaminationType(ExaminationType.INTERNAL_EXAM);
        req.setExaminationName("Internal 1"); req.setExaminationYear("2026-27");
        req.setMaxMarks(new BigDecimal("100")); req.setObtainedMarks(new BigDecimal("85"));

        when(studentRepository.findById(1L)).thenReturn(Optional.of(s));
        when(semesterRepository.findById(1L)).thenReturn(Optional.of(sem));
        when(subjectRepository.findById(1L)).thenReturn(Optional.of(sub));
        when(examRepository.existsByStudentIdAndSemesterIdAndSubjectIdAndExaminationTypeAndExaminationYear(
                1L, 1L, 1L, ExaminationType.INTERNAL_EXAM, "2026-27")).thenReturn(false);
        ExaminationRecord saved = new ExaminationRecord(); saved.setId(1L);
        when(examRepository.save(any())).thenAnswer(i -> i.getArgument(0));

        ExaminationRecordRequest reqCopy = new ExaminationRecordRequest();
        reqCopy.setStudentId(1L); reqCopy.setSemesterId(1L); reqCopy.setSubjectId(1L);
        reqCopy.setExaminationType(ExaminationType.INTERNAL_EXAM);
        reqCopy.setExaminationName("Internal 1"); reqCopy.setExaminationYear("2026-27");
        reqCopy.setMaxMarks(new BigDecimal("100")); reqCopy.setObtainedMarks(new BigDecimal("85"));

        service.createRecord(reqCopy, 100L);
        verify(examRepository, times(1)).save(any());

        // Duplicate attempt
        when(examRepository.existsByStudentIdAndSemesterIdAndSubjectIdAndExaminationTypeAndExaminationYear(
                1L, 1L, 1L, ExaminationType.INTERNAL_EXAM, "2026-27")).thenReturn(true);
        assertThrows(DuplicateResourceException.class,
                () -> service.createRecord(reqCopy, 100L));

        // Obtained > max
        ExaminationRecordRequest bad = new ExaminationRecordRequest();
        bad.setStudentId(1L); bad.setSemesterId(1L); bad.setSubjectId(1L);
        bad.setExaminationType(ExaminationType.INTERNAL_EXAM);
        bad.setExaminationName("X"); bad.setExaminationYear("2026-27");
        bad.setMaxMarks(new BigDecimal("50")); bad.setObtainedMarks(new BigDecimal("90"));
        when(examRepository.existsByStudentIdAndSemesterIdAndSubjectIdAndExaminationTypeAndExaminationYear(
                any(), any(), any(), any(), any())).thenReturn(false);
        assertThrows(IllegalArgumentException.class, () -> service.createRecord(bad, 100L));
    }
}
