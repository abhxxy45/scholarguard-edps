package com.edps.service;

import com.edps.dto.syllabus.SyllabusCreateUpdateDTO;
import com.edps.dto.syllabus.SyllabusDTO;
import com.edps.dto.syllabus.SyllabusSummaryDTO;
import com.edps.entity.User;

import java.util.List;

public interface SyllabusService {

    List<SyllabusSummaryDTO> getSyllabusSummaries(Long courseId, Long semesterId, String category, String search, User currentUser);

    SyllabusDTO getSyllabusById(Long id, User currentUser);

    SyllabusDTO getSyllabusBySubjectId(Long subjectId, User currentUser);

    SyllabusDTO createSyllabus(SyllabusCreateUpdateDTO dto, User adminUser);

    SyllabusDTO updateSyllabus(Long id, SyllabusCreateUpdateDTO dto, User adminUser);

    void deleteSyllabus(Long id, User adminUser);
}
