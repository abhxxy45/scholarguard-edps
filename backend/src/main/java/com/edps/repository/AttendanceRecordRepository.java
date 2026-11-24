package com.edps.repository;

import com.edps.entity.AttendanceRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface AttendanceRecordRepository extends JpaRepository<AttendanceRecord, Long> {

    List<AttendanceRecord> findByStudentId(Long studentId);

    List<AttendanceRecord> findByStudentIdOrderByRecordedAtDesc(Long studentId);

    List<AttendanceRecord> findByStudentIdAndSemesterId(Long studentId, Long semesterId);

    List<AttendanceRecord> findBySubjectId(Long subjectId);

    boolean existsByStudentIdAndSubjectIdAndSemesterIdAndRecordMonth(Long studentId, Long subjectId, Long semesterId, String recordMonth);

    java.util.Optional<AttendanceRecord> findByStudentIdAndSubjectIdAndSemesterId(Long studentId, Long subjectId, Long semesterId);

    java.util.Optional<AttendanceRecord> findByStudentIdAndSubjectId(Long studentId, Long subjectId);

    List<AttendanceRecord> findByAttendancePercentageLessThan(BigDecimal threshold);

    @Query("SELECT AVG(a.attendancePercentage) FROM AttendanceRecord a WHERE a.attendancePercentage IS NOT NULL")
    BigDecimal findAverageAttendancePercentage();

    @Query("SELECT AVG(a.attendancePercentage) FROM AttendanceRecord a WHERE a.student.id = :studentId AND a.attendancePercentage IS NOT NULL")
    BigDecimal findAverageAttendanceByStudentId(@Param("studentId") Long studentId);

    @Query("SELECT COUNT(a) FROM AttendanceRecord a WHERE a.attendancePercentage >= 75")
    long countGoodAttendance();

    @Query("SELECT COUNT(a) FROM AttendanceRecord a WHERE a.attendancePercentage >= 60 AND a.attendancePercentage < 75")
    long countWarningAttendance();

    @Query("SELECT COUNT(a) FROM AttendanceRecord a WHERE a.attendancePercentage < 60")
    long countCriticalAttendance();
}
