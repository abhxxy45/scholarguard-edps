package com.edps.repository;

import com.edps.entity.ClassroomAttendanceSession;
import com.edps.entity.enums.SessionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ClassroomAttendanceSessionRepository extends JpaRepository<ClassroomAttendanceSession, Long> {

    Optional<ClassroomAttendanceSession> findBySessionCode(String sessionCode);

    List<ClassroomAttendanceSession> findByFacultyIdOrderByStartTimeDesc(Long facultyId);

    Optional<ClassroomAttendanceSession> findFirstByFacultyIdAndStatusOrderByStartTimeDesc(Long facultyId, SessionStatus status);

    Optional<ClassroomAttendanceSession> findFirstByDivisionIdAndStatusAndEndTimeAfterOrderByStartTimeDesc(
            Long divisionId, SessionStatus status, LocalDateTime now);

    Optional<ClassroomAttendanceSession> findFirstByDivisionIdAndSubjectIdAndStatusAndEndTimeAfterOrderByStartTimeDesc(
            Long divisionId, Long subjectId, SessionStatus status, LocalDateTime now);

    @Query("SELECT s FROM ClassroomAttendanceSession s WHERE s.division.id = :divisionId AND s.status = 'ACTIVE' AND s.endTime >= :now ORDER BY s.startTime DESC")
    List<ClassroomAttendanceSession> findActiveSessionsForDivision(@Param("divisionId") Long divisionId, @Param("now") LocalDateTime now);

    @Query("SELECT s FROM ClassroomAttendanceSession s WHERE s.faculty.id = :facultyId AND s.sessionDate = :date ORDER BY s.startTime DESC")
    List<ClassroomAttendanceSession> findByFacultyIdAndDate(@Param("facultyId") Long facultyId, @Param("date") LocalDate date);

    @Query("SELECT COALESCE(MAX(s.lectureNumber), 0) FROM ClassroomAttendanceSession s WHERE s.subject.id = :subjectId AND s.division.id = :divisionId")
    Integer findMaxLectureNumber(@Param("subjectId") Long subjectId, @Param("divisionId") Long divisionId);

    @Query("SELECT COUNT(s) > 0 FROM ClassroomAttendanceSession s WHERE s.subject.id = :subjectId AND s.division.id = :divisionId AND s.sessionDate = :date")
    boolean existsBySubjectIdAndDivisionIdAndSessionDate(@Param("subjectId") Long subjectId, @Param("divisionId") Long divisionId, @Param("date") LocalDate date);

    Optional<ClassroomAttendanceSession> findFirstBySubjectIdAndDivisionIdOrderBySessionDateDescStartTimeDesc(
            Long subjectId, Long divisionId);

    @Query("SELECT s FROM ClassroomAttendanceSession s WHERE s.faculty.id = :facultyId " +
           "AND (:subjectId IS NULL OR s.subject.id = :subjectId) " +
           "AND (:divisionId IS NULL OR s.division.id = :divisionId) " +
           "AND (:date IS NULL OR s.sessionDate = :date) " +
           "ORDER BY s.startTime DESC")
    List<ClassroomAttendanceSession> findFacultySessionsFiltered(
            @Param("facultyId") Long facultyId,
            @Param("subjectId") Long subjectId,
            @Param("divisionId") Long divisionId,
            @Param("date") LocalDate date);
}
