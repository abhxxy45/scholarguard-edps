package com.edps.repository;

import com.edps.entity.FacultySubjectAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FacultySubjectAssignmentRepository extends JpaRepository<FacultySubjectAssignment, Long> {

    List<FacultySubjectAssignment> findByFacultyId(Long facultyId);

    List<FacultySubjectAssignment> findByDivisionId(Long divisionId);

    List<FacultySubjectAssignment> findBySubjectId(Long subjectId);

    List<FacultySubjectAssignment> findByDivisionIdAndSubjectId(Long divisionId, Long subjectId);

    Optional<FacultySubjectAssignment> findByFacultyIdAndDivisionIdAndSubjectId(Long facultyId, Long divisionId, Long subjectId);

    boolean existsByFacultyIdAndDivisionIdAndSubjectId(Long facultyId, Long divisionId, Long subjectId);

    boolean existsByFacultyIdAndCourseIdAndDivisionIdAndSemesterIdAndSubjectId(
            Long facultyId, Long courseId, Long divisionId, Long semesterId, Long subjectId);

    @Query("SELECT CASE WHEN COUNT(fsa) > 0 THEN true ELSE false END FROM FacultySubjectAssignment fsa " +
           "WHERE fsa.faculty.id = :facultyId " +
           "AND fsa.division.id = :divisionId " +
           "AND fsa.subject.id = :subjectId " +
           "AND (:courseId IS NULL OR fsa.course.id = :courseId) " +
           "AND (:semesterId IS NULL OR fsa.semester.id = :semesterId)")
    boolean isFacultyAuthorizedForSubject(@Param("facultyId") Long facultyId,
                                         @Param("courseId") Long courseId,
                                         @Param("divisionId") Long divisionId,
                                         @Param("semesterId") Long semesterId,
                                         @Param("subjectId") Long subjectId);
}
