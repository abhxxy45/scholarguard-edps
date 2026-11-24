package com.edps.repository;

import com.edps.entity.Subject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SubjectRepository extends JpaRepository<Subject, Long> {
    List<Subject> findBySemesterId(Long semesterId);
    Optional<Subject> findBySemesterIdAndSubjectCode(Long semesterId, String subjectCode);
}
