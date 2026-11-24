package com.edps.repository;

import com.edps.entity.Division;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DivisionRepository extends JpaRepository<Division, Long> {
    List<Division> findBySemesterId(Long semesterId);
    Optional<Division> findBySemesterIdAndDivisionName(Long semesterId, String divisionName);
}
