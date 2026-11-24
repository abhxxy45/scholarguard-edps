package com.edps.controller;

import com.edps.dto.note.CourseNoteDTO;
import com.edps.entity.User;
import com.edps.exception.ResourceNotFoundException;
import com.edps.exception.UnauthorizedAccessException;
import com.edps.repository.UserRepository;
import com.edps.service.CourseNoteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/course-notes")
public class CourseNoteController {

    @Autowired
    private CourseNoteService courseNoteService;

    @Autowired
    private UserRepository userRepository;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<CourseNoteDTO> uploadNote(
            @RequestParam("file") MultipartFile file,
            @RequestParam("subjectId") Long subjectId,
            @RequestParam(value = "divisionId", required = false) Long divisionId,
            @RequestParam(value = "semesterId", required = false) Long semesterId,
            @RequestParam("title") String title,
            @RequestParam(value = "description", required = false) String description,
            Authentication authentication) {
        User user = getCurrentUser(authentication);
        CourseNoteDTO dto = courseNoteService.uploadNote(file, subjectId, divisionId, semesterId, title, description, user);
        return new ResponseEntity<>(dto, HttpStatus.CREATED);
    }

    @GetMapping("/subject/{subjectId}")
    public ResponseEntity<List<CourseNoteDTO>> getNotesBySubject(
            @PathVariable Long subjectId,
            Authentication authentication) {
        User user = getCurrentUser(authentication);
        return ResponseEntity.ok(courseNoteService.getNotesForSubject(subjectId, user));
    }

    @GetMapping("/student/my-notes")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<CourseNoteDTO>> getMyNotes(Authentication authentication) {
        User user = getCurrentUser(authentication);
        return ResponseEntity.ok(courseNoteService.getNotesForStudent(user));
    }

    @GetMapping
    public ResponseEntity<List<CourseNoteDTO>> getNotes(
            @RequestParam(required = false) Long subjectId,
            Authentication authentication) {
        User user = getCurrentUser(authentication);
        if (subjectId != null) {
            return ResponseEntity.ok(courseNoteService.getNotesForSubject(subjectId, user));
        }
        return ResponseEntity.ok(courseNoteService.getNotesForStudent(user));
    }

    @GetMapping(value = {"/{id}/view", "/view/{id}"}, produces = {MediaType.APPLICATION_PDF_VALUE, MediaType.APPLICATION_OCTET_STREAM_VALUE})
    public ResponseEntity<Resource> viewNote(
            @PathVariable Long id,
            Authentication authentication) throws java.io.IOException {
        User user = getCurrentUser(authentication);
        CourseNoteDTO metadata = courseNoteService.getNoteMetadata(id, user);
        Resource fileResource = courseNoteService.loadNoteFileAsResource(id, user);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .contentLength(fileResource.contentLength())
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + metadata.getFileName() + "\"")
                .header(HttpHeaders.CACHE_CONTROL, "must-revalidate, post-check=0, pre-check=0")
                .header(HttpHeaders.PRAGMA, "public")
                .body(fileResource);
    }

    @GetMapping(value = {"/{id}/download", "/download/{id}"}, produces = {MediaType.APPLICATION_PDF_VALUE, MediaType.APPLICATION_OCTET_STREAM_VALUE})
    public ResponseEntity<Resource> downloadNote(
            @PathVariable Long id,
            Authentication authentication) throws java.io.IOException {
        User user = getCurrentUser(authentication);
        CourseNoteDTO metadata = courseNoteService.getNoteMetadata(id, user);
        Resource fileResource = courseNoteService.loadNoteFileAsResource(id, user);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .contentLength(fileResource.contentLength())
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + metadata.getFileName() + "\"")
                .header(HttpHeaders.CACHE_CONTROL, "must-revalidate, post-check=0, pre-check=0")
                .header(HttpHeaders.PRAGMA, "public")
                .body(fileResource);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CourseNoteDTO> getNoteMetadata(
            @PathVariable Long id,
            Authentication authentication) {
        User user = getCurrentUser(authentication);
        return ResponseEntity.ok(courseNoteService.getNoteMetadata(id, user));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public ResponseEntity<Void> deleteNote(
            @PathVariable Long id,
            Authentication authentication) {
        User user = getCurrentUser(authentication);
        courseNoteService.deleteNote(id, user);
        return ResponseEntity.noContent().build();
    }

    private User getCurrentUser(Authentication authentication) {
        if (authentication == null) {
            throw new UnauthorizedAccessException("Unauthenticated request");
        }
        return userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", authentication.getName()));
    }
}
