package com.edps.repository;

import com.edps.entity.Student;
import com.edps.entity.enums.FeeStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long>, JpaSpecificationExecutor<Student> {

    Optional<Student> findByEnrollmentNumber(String enrollmentNumber);

    Optional<Student> findByRollNumber(String rollNumber);

    Optional<Student> findByUserId(Long userId);

    @Query("SELECT s FROM Student s LEFT JOIN FETCH s.user WHERE s.id = :id")
    Optional<Student> findByIdWithUser(Long id);

    List<Student> findByDepartmentId(Long departmentId);

    List<Student> findByCourseId(Long courseId);

    List<Student> findByCurrentSemesterId(Long semesterId);

    List<Student> findByDivisionId(Long divisionId);

    List<Student> findByDivisionIdIn(java.util.Collection<Long> divisionIds);

    List<Student> findByFeeStatus(FeeStatus feeStatus);

    boolean existsByEnrollmentNumber(String enrollmentNumber);

    boolean existsByRollNumber(String rollNumber);

    boolean existsByUserId(Long userId);

    long countByDepartmentId(Long departmentId);

    long countByCurrentSemesterId(Long semesterId);

    long countByDivisionId(Long divisionId);
}
