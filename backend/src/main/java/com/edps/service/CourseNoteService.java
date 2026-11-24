package com.edps.service;

import com.edps.dto.note.CourseNoteDTO;
import com.edps.entity.User;
import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface CourseNoteService {

    CourseNoteDTO uploadNote(MultipartFile file, Long subjectId, Long divisionId, Long semesterId,
                             String title, String description, User currentUser);

    List<CourseNoteDTO> getNotesForSubject(Long subjectId, User currentUser);

    List<CourseNoteDTO> getNotesForStudent(User currentUser);

    Resource loadNoteFileAsResource(Long noteId, User currentUser);

    CourseNoteDTO getNoteMetadata(Long noteId, User currentUser);

    void deleteNote(Long noteId, User currentUser);
}
