package com.edps.repository;

import com.edps.entity.StudentAttendanceSession;
import com.edps.entity.enums.AttendanceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface StudentAttendanceSessionRepository extends JpaRepository<StudentAttendanceSession, Long> {

    List<StudentAttendanceSession> findByStudentIdOrderByAttendanceDateDesc(Long studentId);

    List<StudentAttendanceSession> findByStudentIdAndSubjectIdOrderByAttendanceDateDesc(Long studentId, Long subjectId);

    List<StudentAttendanceSession> findByDivisionIdAndSubjectIdAndAttendanceDateAndSessionSlot(
            Long divisionId, Long subjectId, LocalDate attendanceDate, String sessionSlot);

    Optional<StudentAttendanceSession> findByStudentIdAndSubjectIdAndAttendanceDateAndSessionSlot(
            Long studentId, Long subjectId, LocalDate attendanceDate, String sessionSlot);

    boolean existsByStudentIdAndSubjectIdAndAttendanceDateAndSessionSlot(
            Long studentId, Long subjectId, LocalDate attendanceDate, String sessionSlot);

    long countByStudentId(Long studentId);

    long countByStudentIdAndStatus(Long studentId, AttendanceStatus status);

    long countByStudentIdAndSubjectId(Long studentId, Long subjectId);

    long countByStudentIdAndSubjectIdAndStatus(Long studentId, Long subjectId, AttendanceStatus status);

    long countByDivisionIdAndSubjectId(Long divisionId, Long subjectId);

    long countByDivisionIdAndSubjectIdAndStatus(Long divisionId, Long subjectId, AttendanceStatus status);

    @Query("SELECT DISTINCT s.subject.id FROM StudentAttendanceSession s WHERE s.student.id = :studentId")
    List<Long> findDistinctSubjectIdsByStudentId(@Param("studentId") Long studentId);

    @Query("SELECT s FROM StudentAttendanceSession s WHERE s.division.id = :divisionId " +
           "AND (:subjectId IS NULL OR s.subject.id = :subjectId) " +
           "AND (:attendanceDate IS NULL OR s.attendanceDate = :attendanceDate) " +
           "ORDER BY s.attendanceDate DESC, s.sessionSlot ASC")
    List<StudentAttendanceSession> searchSessions(@Param("divisionId") Long divisionId,
                                                @Param("subjectId") Long subjectId,
                                                @Param("attendanceDate") LocalDate attendanceDate);

    @Query("SELECT s.student.id, s.status, COUNT(s) FROM StudentAttendanceSession s " +
           "WHERE s.student.id IN :studentIds GROUP BY s.student.id, s.status")
    List<Object[]> countStatusGroupedByStudentIds(@Param("studentIds") Collection<Long> studentIds);

    @Query("SELECT s.student.id, s.status, COUNT(s) FROM StudentAttendanceSession s " +
           "WHERE s.student.id = :studentId GROUP BY s.student.id, s.status")
    List<Object[]> countStatusGroupedByStudentId(@Param("studentId") Long studentId);
}
