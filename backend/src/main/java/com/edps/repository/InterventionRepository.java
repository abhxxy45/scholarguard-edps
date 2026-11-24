package com.edps.repository;

import com.edps.entity.Intervention;
import com.edps.entity.enums.ImprovementStatus;
import com.edps.entity.enums.InterventionStatus;
import com.edps.entity.enums.InterventionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface InterventionRepository extends JpaRepository<Intervention, Long> {

    List<Intervention> findByStudentId(Long studentId);

    List<Intervention> findByStudentIdOrderByScheduledDateDesc(Long studentId);

    List<Intervention> findByStudentIdInOrderByScheduledDateDesc(java.util.Collection<Long> studentIds);

    List<Intervention> findByFacultyId(Long facultyId);

    List<Intervention> findByFacultyIdOrderByScheduledDateDesc(Long facultyId);

    List<Intervention> findByFacultyIdAndStatus(Long facultyId, InterventionStatus status);

    List<Intervention> findByStatus(InterventionStatus status);

    List<Intervention> findByInterventionType(InterventionType interventionType);

    List<Intervention> findByImprovementStatus(ImprovementStatus improvementStatus);

    List<Intervention> findByScheduledDateBetween(LocalDate startDate, LocalDate endDate);

    List<Intervention> findAllByOrderByScheduledDateDesc();

    long countByStatus(InterventionStatus status);

    long countByFacultyId(Long facultyId);

    long countByFacultyIdAndStatus(Long facultyId, InterventionStatus status);

    long countByStudentId(Long studentId);

    long countByStudentIdAndStatus(Long studentId, InterventionStatus status);

    boolean existsByStudentIdAndInterventionTypeAndStatusIn(
            Long studentId,
            InterventionType interventionType,
            java.util.Collection<InterventionStatus> statuses);
}
