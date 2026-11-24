package com.edps.repository;

import com.edps.entity.FacultyAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FacultyAssignmentRepository extends JpaRepository<FacultyAssignment, Long> {

    @Query("SELECT fa FROM FacultyAssignment fa WHERE fa.faculty.id = :facultyId")
    List<FacultyAssignment> findByFacultyId(@Param("facultyId") Long facultyId);

    @Query("SELECT fa FROM FacultyAssignment fa WHERE fa.faculty.id = :facultyId")
    List<FacultyAssignment> findAllByFacultyId(@Param("facultyId") Long facultyId);

    @Query("SELECT fa FROM FacultyAssignment fa WHERE fa.faculty.username = :username")
    List<FacultyAssignment> findByFacultyUsername(@Param("username") String username);

    List<FacultyAssignment> findByFacultyIdNumberIgnoreCase(String facultyIdNumber);

    Optional<FacultyAssignment> findFirstByFacultyId(Long facultyId);

    Optional<FacultyAssignment> findFirstByFacultyIdNumberIgnoreCase(String facultyIdNumber);

    Optional<FacultyAssignment> findByFacultyIdAndDivisionId(Long facultyId, Long divisionId);

    boolean existsByFacultyIdAndDivisionId(Long facultyId, Long divisionId);

    boolean existsByFacultyId(Long facultyId);

    boolean existsByFacultyIdNumber(String facultyIdNumber);

    List<FacultyAssignment> findByDivisionId(Long divisionId);

    List<FacultyAssignment> findByDepartmentId(Long departmentId);
}
