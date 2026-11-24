package com.edps.repository;

import com.edps.entity.Recommendation;
import com.edps.entity.enums.RecommendationType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RecommendationRepository extends JpaRepository<Recommendation, Long> {

    List<Recommendation> findByStudentId(Long studentId);

    List<Recommendation> findByStudentIdOrderByGeneratedAtDesc(Long studentId);

    List<Recommendation> findByStudentIdAndStatus(Long studentId, String status);

    List<Recommendation> findByRecommendationType(RecommendationType recommendationType);

    List<Recommendation> findByPredictionId(Long predictionId);

    boolean existsByStudentIdAndRecommendationTypeAndStatus(Long studentId, RecommendationType recommendationType, String status);

    long countByStudentIdAndStatus(Long studentId, String status);
}
