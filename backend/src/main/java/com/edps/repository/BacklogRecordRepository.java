package com.edps.repository;

import com.edps.entity.BacklogRecord;
import com.edps.entity.enums.BacklogStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BacklogRecordRepository extends JpaRepository<BacklogRecord, Long> {

    List<BacklogRecord> findByStudentId(Long studentId);

    List<BacklogRecord> findByStudentIdAndBacklogStatus(Long studentId, BacklogStatus backlogStatus);

    List<BacklogRecord> findByStudentIdAndSemesterId(Long studentId, Long semesterId);

    long countByStudentIdAndBacklogStatus(Long studentId, BacklogStatus backlogStatus);

    long countByBacklogStatus(BacklogStatus backlogStatus);
}
