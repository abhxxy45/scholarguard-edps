package com.edps.repository;

import com.edps.entity.SyllabusUnit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SyllabusUnitRepository extends JpaRepository<SyllabusUnit, Long> {
    List<SyllabusUnit> findBySyllabusIdOrderByDisplayOrderAscUnitNumberAsc(Long syllabusId);
}
