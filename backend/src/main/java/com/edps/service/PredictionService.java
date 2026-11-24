package com.edps.service;

import com.edps.dto.prediction.PredictionHistoryDTO;
import com.edps.dto.prediction.PredictionResponseDTO;
import com.edps.dto.prediction.StudentMLFeaturesDTO;

import java.util.List;

public interface PredictionService {

    PredictionResponseDTO predictDropoutRisk(Long studentId);

    PredictionResponseDTO getLatestPrediction(Long studentId);

    List<PredictionHistoryDTO> getPredictionHistory(Long studentId);

    List<PredictionHistoryDTO> getAllRecentPredictions();

    StudentMLFeaturesDTO extractStudentFeatures(Long studentId);
}
