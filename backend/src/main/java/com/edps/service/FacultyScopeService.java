package com.edps.service;

import com.edps.entity.FacultyAssignment;
import com.edps.entity.FacultySubjectAssignment;
import com.edps.entity.Student;
import com.edps.exception.ResourceNotFoundException;
import com.edps.exception.UnauthorizedAccessException;
import com.edps.repository.FacultyAssignmentRepository;
import com.edps.repository.FacultySubjectAssignmentRepository;
import com.edps.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/**
 * Centralizes the server-side class scope used by faculty-facing endpoints.
 * Both class-level and subject-level assignments grant access; no client-supplied
 * division, program, or student identifier is trusted without this check.
 */
@Service
public class FacultyScopeService {

    @Autowired
    private FacultyAssignmentRepository facultyAssignmentRepository;

    @Autowired
    private FacultySubjectAssignmentRepository facultySubjectAssignmentRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Transactional(readOnly = true)
    public Set<Long> getAllowedDivisionIds(Long facultyUserId) {
        if (facultyUserId == null) {
            throw new UnauthorizedAccessException("Faculty identity is required.");
        }

        List<FacultyAssignment> classAssignments = facultyAssignmentRepository.findByFacultyId(facultyUserId);
        List<FacultySubjectAssignment> subjectAssignments = facultySubjectAssignmentRepository.findByFacultyId(facultyUserId);

        Set<Long> divisionIds = new LinkedHashSet<>();
        for (FacultyAssignment assignment : classAssignments) {
            if (assignment.getDivision() != null) {
                divisionIds.add(assignment.getDivision().getId());
            }
        }
        for (FacultySubjectAssignment assignment : subjectAssignments) {
            if (assignment.getDivision() != null) {
                divisionIds.add(assignment.getDivision().getId());
            }
        }

        if (divisionIds.isEmpty()) {
            throw new UnauthorizedAccessException(
                    "Faculty access violation: No assigned classes or subjects found for your account.");
        }
        return divisionIds;
    }

    @Transactional(readOnly = true)
    public Student assertCanAccessStudent(Long facultyUserId, Long studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));

        Set<Long> allowedDivisionIds = getAllowedDivisionIds(facultyUserId);
        if (student.getDivision() == null || !allowedDivisionIds.contains(student.getDivision().getId())) {
            throw new UnauthorizedAccessException(
                    "Faculty access violation: You are restricted to students in your assigned classes.");
        }
        return student;
    }

    @Transactional(readOnly = true)
    public void assertCanViewIntervention(Long facultyUserId, Long interventionFacultyId, Long studentId) {
        assertCanAccessStudent(facultyUserId, studentId);
        if (interventionFacultyId == null) {
            throw new UnauthorizedAccessException("Intervention case has no assigned faculty owner.");
        }
    }

    @Transactional(readOnly = true)
    public void assertCanModifyIntervention(Long facultyUserId, Long interventionFacultyId, Long studentId) {
        if (facultyUserId == null || interventionFacultyId == null || !facultyUserId.equals(interventionFacultyId)) {
            throw new UnauthorizedAccessException(
                    "Faculty access violation: Only the assigned case owner may modify this intervention.");
        }
        assertCanAccessStudent(facultyUserId, studentId);
    }
}
