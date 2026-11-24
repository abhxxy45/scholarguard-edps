package com.edps.repository;

import com.edps.entity.SemesterResult;
import com.edps.entity.enums.ResultStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface SemesterResultRepository extends JpaRepository<SemesterResult, Long> {

    List<SemesterResult> findByStudentId(Long studentId);

    Optional<SemesterResult> findByStudentIdAndSemesterId(Long studentId, Long semesterId);

    List<SemesterResult> findByStudentIdOrderBySemesterIdDesc(Long studentId);

    @Query("SELECT sr.student.id, sr.semester.id, sr.cgpa FROM SemesterResult sr " +
           "WHERE sr.student.id IN :studentIds")
    List<Object[]> findStudentIdSemesterIdCgpaByStudentIds(@Param("studentIds") Collection<Long> studentIds);

    List<SemesterResult> findByBacklogsCountGreaterThan(Integer minBacklogs);

    List<SemesterResult> findByResultStatus(ResultStatus resultStatus);
}
