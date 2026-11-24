package com.edps.repository;

import com.edps.entity.Syllabus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SyllabusRepository extends JpaRepository<Syllabus, Long> {
    Optional<Syllabus> findBySubjectId(Long subjectId);
    List<Syllabus> findByCourseId(Long courseId);
    List<Syllabus> findBySemesterId(Long semesterId);
    List<Syllabus> findByCourseIdAndSemesterId(Long courseId, Long semesterId);
    boolean existsBySubjectId(Long subjectId);
}
