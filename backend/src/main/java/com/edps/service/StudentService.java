package com.edps.service;

import com.edps.dto.student.*;
import com.edps.security.CustomUserDetails;
import org.springframework.data.domain.Pageable;

public interface StudentService {

    StudentResponseDTO registerStudent(StudentRequestDTO request, Long authUserId);

    StudentResponseDTO getStudentById(Long id, CustomUserDetails currentUser);

    StudentResponseDTO getCurrentStudentProfile(String username);

    StudentResponseDTO updateStudent(Long id, StudentUpdateDTO updateDto, CustomUserDetails currentUser);

    StudentResponseDTO updateStudentSelf(StudentSelfUpdateDTO updateDto, String username);

    void deactivateStudentSelf(String username);

    StudentResponseDTO updateStudentByFaculty(Long id, FacultyStudentUpdateDTO updateDto, CustomUserDetails currentUser);

    PagedResponse<StudentSummaryDTO> searchStudents(StudentSearchCriteria criteria, Pageable pageable);

    PagedResponse<StudentSummaryDTO> searchStudents(StudentSearchCriteria criteria, Pageable pageable, CustomUserDetails currentUser);
}
