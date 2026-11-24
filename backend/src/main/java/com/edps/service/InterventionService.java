package com.edps.service;

import com.edps.dto.intervention.InterventionProgressUpdateDTO;
import com.edps.dto.intervention.InterventionRequestDTO;
import com.edps.dto.intervention.InterventionResponseDTO;
import com.edps.dto.intervention.InterventionUpdateDTO;

import java.util.List;

public interface InterventionService {

    InterventionResponseDTO createIntervention(InterventionRequestDTO dto, Long facultyUserId);

    InterventionResponseDTO updateIntervention(Long id, InterventionUpdateDTO dto, Long facultyUserId);

    InterventionResponseDTO updateInterventionProgress(Long id, InterventionProgressUpdateDTO dto, Long facultyUserId);

    InterventionResponseDTO getInterventionById(Long id);

    List<InterventionResponseDTO> getInterventionsByStudent(Long studentId);

    List<InterventionResponseDTO> getMyInterventions(Long studentUserId);

    List<InterventionResponseDTO> getAllInterventions();

    List<InterventionResponseDTO> getFacultyInterventions(Long facultyUserId);
}
