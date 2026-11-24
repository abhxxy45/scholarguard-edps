package com.edps.repository;

import com.edps.entity.MLPrediction;
import com.edps.entity.enums.RiskCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.lang.annotation.Native;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface MLPredictionRepository extends JpaRepository<MLPrediction, Long> {

    List<MLPrediction> findByStudentId(Long studentId);

    List<MLPrediction> findByStudentIdOrderByPredictionDateDesc(Long studentId);

    Optional<MLPrediction> findFirstByStudentIdOrderByPredictionDateDesc(Long studentId);

    List<MLPrediction> findByRiskCategory(RiskCategory riskCategory);

    List<MLPrediction> findAllByOrderByPredictionDateDesc();

    long countByRiskCategory(RiskCategory riskCategory);

    /**
     * Returns the most recent prediction for every student in a single query.
     * Replaces the previous per-student N+1 lookup used in dashboard builders.
     */
    @Query("SELECT p FROM MLPrediction p WHERE p.predictionDate = (" +
            "SELECT MAX(p2.predictionDate) FROM MLPrediction p2 WHERE p2.student.id = p.student.id)")
    List<MLPrediction> findLatestPredictionPerStudent();

    /**
     * Institutional average dropout probability across all stored predictions.
     */
    @Query("SELECT AVG(p.dropoutProbability) FROM MLPrediction p")
    BigDecimal findAverageDropoutProbability();

    /**
     * Average dropout probability across each student's latest prediction only,
     * avoiding over-weighting students assessed frequently.
     */
    @Query("SELECT AVG(p.dropoutProbability) FROM MLPrediction p WHERE p.predictionDate = (" +
            "SELECT MAX(p2.predictionDate) FROM MLPrediction p2 WHERE p2.student.id = p.student.id)")
    BigDecimal findAverageDropoutProbabilityOfLatestPredictions();
}
