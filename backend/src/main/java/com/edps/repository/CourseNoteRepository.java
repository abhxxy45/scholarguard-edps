package com.edps.repository;

import com.edps.entity.CourseNote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CourseNoteRepository extends JpaRepository<CourseNote, Long> {

    List<CourseNote> findBySubjectIdOrderByUploadedAtDesc(Long subjectId);

    List<CourseNote> findByCourseIdAndSemesterIdOrderByUploadedAtDesc(Long courseId, Long semesterId);

    List<CourseNote> findByFacultyIdOrderByUploadedAtDesc(Long facultyId);

    List<CourseNote> findByDivisionIdOrderByUploadedAtDesc(Long divisionId);
}
