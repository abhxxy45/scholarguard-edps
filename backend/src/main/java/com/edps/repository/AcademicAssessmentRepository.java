package com.edps.repository;

import com.edps.entity.AcademicAssessment;
import com.edps.entity.enums.AssessmentType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AcademicAssessmentRepository extends JpaRepository<AcademicAssessment, Long> {

    List<AcademicAssessment> findByStudentId(Long studentId);

    List<AcademicAssessment> findByStudentIdAndSemesterId(Long studentId, Long semesterId);

    List<AcademicAssessment> findByStudentIdAndAssessmentType(Long studentId, AssessmentType assessmentType);

    List<AcademicAssessment> findByStudentIdAndAssessmentTypeAndSemesterId(Long studentId, AssessmentType assessmentType, Long semesterId);

    List<AcademicAssessment> findByStudentIdOrderByRecordedAtDesc(Long studentId);

    List<AcademicAssessment> findBySubjectId(Long subjectId);

    List<AcademicAssessment> findByStudentIdAndIsPassed(Long studentId, Boolean isPassed);
}
