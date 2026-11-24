package com.edps.service;

import com.edps.dto.recommendation.RecommendationDTO;

import java.util.List;

public interface RecommendationService {

    List<RecommendationDTO> generateRecommendations(Long studentId, Long predictionId);

    List<RecommendationDTO> getRecommendationsByStudent(Long studentId);

    List<RecommendationDTO> getMyRecommendations(Long studentUserId);

    RecommendationDTO updateRecommendationStatus(Long recommendationId, String status, Long currentUserId);
}
