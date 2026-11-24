package com.edps.service.impl;

import com.edps.dto.note.CourseNoteDTO;
import com.edps.entity.*;
import com.edps.exception.ResourceNotFoundException;
import com.edps.exception.UnauthorizedAccessException;
import com.edps.repository.*;
import com.edps.service.CourseNoteService;
import com.edps.entity.enums.RoleType;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import com.lowagie.text.Document;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfWriter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import javax.annotation.PostConstruct;
import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.*;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class CourseNoteServiceImpl implements CourseNoteService {

    private static final Logger logger = LoggerFactory.getLogger(CourseNoteServiceImpl.class);
    private final Path rootStorageLocation = Paths.get("uploads/notes").toAbsolutePath().normalize();
    private static final long MAX_FILE_SIZE = 15 * 1024 * 1024; // 15MB limit

    @Autowired
    private CourseNoteRepository courseNoteRepository;

    @Autowired
    private FacultySubjectAssignmentRepository facultySubjectAssignmentRepository;

    @Autowired
    private FacultyAssignmentRepository facultyAssignmentRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @Autowired
    private DivisionRepository divisionRepository;

    @Autowired
    private SemesterRepository semesterRepository;

    @Autowired
    private StudentRepository studentRepository;

    @PostConstruct
    public void init() {
        try {
            Files.createDirectories(rootStorageLocation);
            ensureSamplePdfExists();
        } catch (IOException e) {
            throw new RuntimeException("Could not initialize storage directory for course notes", e);
        }
    }

    private void ensureSamplePdfExists() {
        try {
            Path targetFile = this.rootStorageLocation.resolve("sample_unit1_notes.pdf").normalize();
            if (!Files.exists(targetFile) || Files.size(targetFile) < 1000) {
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                Document doc = new Document(PageSize.A4, 40, 40, 50, 50);
                PdfWriter.getInstance(doc, out);
                doc.open();

                // Page 1
                Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, new Color(23, 74, 58));
                Font subFont = FontFactory.getFont(FontFactory.HELVETICA, 11, Color.DARK_GRAY);
                Font headFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 13, new Color(184, 74, 74));
                Font textFont = FontFactory.getFont(FontFactory.HELVETICA, 10, Color.BLACK);

                doc.add(new Paragraph("EDPS ACADEMIC COURSE NOTES", titleFont));
                doc.add(new Paragraph("Subject: Programming Principles with C (IT101) • Semester I", subFont));
                doc.add(new Paragraph("Unit 1: Introduction to C and Programming Fundamentals\n\n", subFont));
                doc.add(new Paragraph("1.1 Fundamental Programming Concepts", headFont));
                doc.add(new Paragraph("This handout outlines the core syntax, memory representation, and compilation workflow for imperative programming in C. Students are expected to review this material prior to laboratory sessions.\n\n", textFont));
                doc.add(new Paragraph("Key topics covered:\n• Algorithms, Flowcharts, and Pseudocode representations\n• C Program Structure and Compilation Model (Preprocessing, Assembly, Linking)\n• Preprocessor Directives (#include, #define)\n• Variable Declarations, Literals, and Storage Classes (auto, static, extern, register)\n\n", textFont));

                // Page 2
                doc.newPage();
                doc.add(new Paragraph("1.2 Variables, Data Types & Formatted I/O", headFont));
                doc.add(new Paragraph("C supports fundamental primitive data types: int, float, double, and char. Each type corresponds directly to hardware register representations.\n\n", textFont));
                doc.add(new Paragraph("Formatted Input/Output Functions:\n• printf(): Formats output to stdout using format specifiers (%d, %f, %c, %s, %lf)\n• scanf(): Reads formatted input from stdin into memory addresses using &\n\n", textFont));
                doc.add(new Paragraph("Sample Program:\n#include <stdio.h>\nint main() {\n    printf(\"Welcome to EDPS Course Notes!\\n\");\n    return 0;\n}\n\n", textFont));

                // Page 3
                doc.newPage();
                doc.add(new Paragraph("1.3 Lab Practice Problem Set", headFont));
                doc.add(new Paragraph("1. Implement a program to compute the area and circumference of a circle.\n2. Write a program to evaluate quadratic roots with discriminant checks.\n3. Implement a temperature conversion utility (Celsius to Fahrenheit).\n4. Reverse a 4-digit integer and test for palindrome condition.\n5. Compute gross salary given basic pay, DA (40%), and HRA (20%).\n\n", textFont));
                doc.add(new Paragraph("Recommended Textbooks:\n• Programming in ANSI C by E. Balagurusamy (8th Edition, McGraw Hill)\n• The C Programming Language by Brian W. Kernighan and Dennis M. Ritchie\n", subFont));

                doc.close();
                byte[] bytes = out.toByteArray();
                Files.write(targetFile, bytes);

                Path alt1 = Paths.get("backend/uploads/notes").resolve("sample_unit1_notes.pdf").toAbsolutePath().normalize();
                if (!alt1.equals(targetFile)) {
                    Files.createDirectories(alt1.getParent());
                    Files.write(alt1, bytes);
                }
                logger.info("Successfully generated authentic 3-page sample course note PDF: {} bytes", bytes.length);
            }
        } catch (Exception e) {
            logger.warn("Could not generate sample PDF note: {}", e.getMessage());
        }
    }

    @Override
    public CourseNoteDTO uploadNote(MultipartFile file, Long subjectId, Long divisionId, Long semesterId,
                                    String title, String description, User currentUser) {
        // 1. Role verification
        boolean isFaculty = currentUser.getRole() != null && currentUser.getRole().getName() == RoleType.FACULTY;
        if (!isFaculty) {
            throw new UnauthorizedAccessException("Only authorized faculty members can upload course notes.");
        }

        // 2. File validation (enforce PDF format, size, and MIME type strictly)
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Cannot upload an empty file.");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("File size exceeds maximum allowed limit of 15MB.");
        }

        String originalFilename = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : "");
        if (!originalFilename.toLowerCase().endsWith(".pdf")) {
            throw new IllegalArgumentException("Only PDF documents (.pdf) are permitted.");
        }

        String contentType = file.getContentType();
        if (contentType == null || (!contentType.equalsIgnoreCase("application/pdf") && !contentType.equalsIgnoreCase("application/x-pdf"))) {
            throw new IllegalArgumentException("Invalid file format: MIME type must be application/pdf.");
        }

        // 3. Fetch subject and infer semester/division if not explicitly supplied
        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() -> new ResourceNotFoundException("Subject", "id", subjectId));

        Semester semester = semesterId != null ? semesterRepository.findById(semesterId).orElse(null) : null;
        if (semester == null) {
            semester = subject.getSemester();
        }
        if (semester == null) {
            throw new ResourceNotFoundException("Semester not associated with subject " + subjectId);
        }

        Division division = divisionId != null ? divisionRepository.findById(divisionId).orElse(null) : null;
        if (division == null) {
            List<FacultySubjectAssignment> assignments = facultySubjectAssignmentRepository.findByFacultyId(currentUser.getId());
            division = assignments.stream()
                    .filter(a -> a.getSubject().getId().equals(subjectId))
                    .map(FacultySubjectAssignment::getDivision)
                    .findFirst()
                    .orElse(null);
        }
        if (division == null) {
            throw new UnauthorizedAccessException("Faculty access violation: You are not authorized to upload notes for " +
                    subject.getSubjectCode() + " - " + subject.getSubjectName());
        }

        Course course = semester.getCourse();

        // 4. Server-side subject-level authorization check: Faculty + Program + Division + Semester + Course/Subject
        boolean authorized = facultySubjectAssignmentRepository.isFacultyAuthorizedForSubject(
                currentUser.getId(), course != null ? course.getId() : null, division.getId(), semester.getId(), subject.getId());

        if (!authorized) {
            throw new UnauthorizedAccessException("Faculty access violation: You are not authorized to upload notes for " +
                    subject.getSubjectCode() + " - " + subject.getSubjectName() + " in Division " + division.getDivisionName());
        }

        // 5. Secure filename and path traversal prevention
        String safeName = originalFilename.replaceAll("[^a-zA-Z0-9.-]", "_");
        String storedFileName = UUID.randomUUID().toString() + "_" + safeName;
        Path targetLocation = this.rootStorageLocation.resolve(storedFileName).normalize();

        if (!targetLocation.startsWith(this.rootStorageLocation)) {
            throw new SecurityException("Path traversal attempt detected. File storage rejected.");
        }

        try {
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new RuntimeException("Failed to store course note PDF on disk: " + e.getMessage(), e);
        }

        // 6. Save metadata
        CourseNote note = new CourseNote(
                currentUser, course, semester, division, subject,
                title != null && !title.trim().isEmpty() ? title.trim() : originalFilename,
                description, originalFilename, storedFileName, file.getSize(), "application/pdf"
        );

        CourseNote saved = courseNoteRepository.save(note);
        return mapToDTO(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CourseNoteDTO> getNotesForSubject(Long subjectId, User currentUser) {
        verifySubjectReadAccess(subjectId, currentUser);
        List<CourseNote> notes = courseNoteRepository.findBySubjectIdOrderByUploadedAtDesc(subjectId);
        return notes.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CourseNoteDTO> getNotesForStudent(User currentUser) {
        Student student = studentRepository.findByUserId(currentUser.getId())
                .orElseThrow(() -> new UnauthorizedAccessException("Student profile not found."));

        Semester activeSemester = student.getCurrentSemester();
        if (activeSemester == null) {
            return Collections.emptyList();
        }

        List<Subject> subjects = subjectRepository.findBySemesterId(activeSemester.getId());
        List<CourseNoteDTO> allNotes = new ArrayList<>();
        for (Subject sub : subjects) {
            List<CourseNote> notes = courseNoteRepository.findBySubjectIdOrderByUploadedAtDesc(sub.getId());
            for (CourseNote n : notes) {
                // Return notes matching student's division or general
                if (n.getDivision() == null || n.getDivision().getId().equals(student.getDivision().getId())) {
                    allNotes.add(mapToDTO(n));
                }
            }
        }

        return allNotes;
    }

    @Override
    @Transactional(readOnly = true)
    public Resource loadNoteFileAsResource(Long noteId, User currentUser) {
        CourseNote note = courseNoteRepository.findById(noteId)
                .orElseThrow(() -> new ResourceNotFoundException("CourseNote", "id", noteId));

        verifyNoteAccess(note, currentUser);

        try {
            Path filePath = this.rootStorageLocation.resolve(note.getStoredFileName()).normalize();
            if (!filePath.startsWith(this.rootStorageLocation)) {
                throw new SecurityException("Path traversal attempt detected.");
            }

            if (!Files.exists(filePath)) {
                // Fallback check alternative upload locations
                Path alt1 = Paths.get("backend/uploads/notes").resolve(note.getStoredFileName()).toAbsolutePath().normalize();
                Path alt2 = Paths.get("uploads/notes").resolve(note.getStoredFileName()).toAbsolutePath().normalize();
                if (Files.exists(alt1)) {
                    filePath = alt1;
                } else if (Files.exists(alt2)) {
                    filePath = alt2;
                }
            }

            Resource resource = new UrlResource(filePath.toUri());
            if (resource.exists() && resource.isReadable() && resource.contentLength() > 0) {
                return resource;
            } else {
                throw new ResourceNotFoundException("File", "name", note.getFileName() + " (file empty or missing on disk)");
            }
        } catch (IOException e) {
            throw new ResourceNotFoundException("File", "name", note.getFileName());
        }
    }

    @Override
    @Transactional(readOnly = true)
    public CourseNoteDTO getNoteMetadata(Long noteId, User currentUser) {
        CourseNote note = courseNoteRepository.findById(noteId)
                .orElseThrow(() -> new ResourceNotFoundException("CourseNote", "id", noteId));
        verifyNoteAccess(note, currentUser);
        return mapToDTO(note);
    }

    @Override
    public void deleteNote(Long noteId, User currentUser) {
        CourseNote note = courseNoteRepository.findById(noteId)
                .orElseThrow(() -> new ResourceNotFoundException("CourseNote", "id", noteId));

        // Only the faculty author or admin can delete
        boolean isAdmin = currentUser.getRole() != null && currentUser.getRole().getName() == RoleType.ADMIN;
        boolean isOwner = note.getFaculty().getId().equals(currentUser.getId());

        if (!isAdmin && !isOwner) {
            throw new UnauthorizedAccessException("You are not authorized to delete this course note.");
        }

        // Delete disk file
        try {
            Path filePath = this.rootStorageLocation.resolve(note.getStoredFileName()).normalize();
            if (filePath.startsWith(this.rootStorageLocation)) {
                Files.deleteIfExists(filePath);
            }
        } catch (IOException e) {
            // Log and continue with DB deletion
        }

        courseNoteRepository.delete(note);
    }

    private void verifySubjectReadAccess(Long subjectId, User currentUser) {
        boolean isAdmin = currentUser.getRole() != null && currentUser.getRole().getName() == RoleType.ADMIN;
        if (isAdmin) return;

        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() -> new ResourceNotFoundException("Subject", "id", subjectId));

        boolean isFaculty = currentUser.getRole() != null && currentUser.getRole().getName() == RoleType.FACULTY;
        if (isFaculty) {
            List<FacultyAssignment> assignments = facultyAssignmentRepository.findByFacultyId(currentUser.getId());
            boolean match = assignments.stream().anyMatch(a -> a.getCourse() != null &&
                    subject.getSemester() != null &&
                    subject.getSemester().getCourse() != null &&
                    a.getCourse().getId().equals(subject.getSemester().getCourse().getId()));
            if (!match) {
                throw new UnauthorizedAccessException("Faculty access violation: You are not authorized for this subject.");
            }
            return;
        }

        boolean isStudent = currentUser.getRole() != null && currentUser.getRole().getName() == RoleType.STUDENT;
        if (isStudent) {
            Student student = studentRepository.findByUserId(currentUser.getId())
                    .orElseThrow(() -> new UnauthorizedAccessException("Student profile not found."));
            Semester sem = student.getCurrentSemester();
            if (sem == null || subject.getSemester() == null || !sem.getId().equals(subject.getSemester().getId())) {
                throw new UnauthorizedAccessException("Student restricted to enrolled semester course notes.");
            }
            return;
        }

        throw new UnauthorizedAccessException("Unauthenticated request.");
    }

    private void verifyNoteAccess(CourseNote note, User currentUser) {
        boolean isAdmin = currentUser.getRole() != null && currentUser.getRole().getName() == RoleType.ADMIN;
        if (isAdmin) return;

        boolean isFaculty = currentUser.getRole() != null && currentUser.getRole().getName() == RoleType.FACULTY;
        if (isFaculty) {
            List<FacultyAssignment> assignments = facultyAssignmentRepository.findByFacultyId(currentUser.getId());
            boolean divMatch = assignments.stream().anyMatch(a -> a.getDivision().getId().equals(note.getDivision().getId()));
            if (!divMatch) {
                throw new UnauthorizedAccessException("Faculty access violation: Note is outside your assigned division.");
            }
            return;
        }

        boolean isStudent = currentUser.getRole() != null && currentUser.getRole().getName() == RoleType.STUDENT;
        if (isStudent) {
            Student student = studentRepository.findByUserId(currentUser.getId())
                    .orElseThrow(() -> new UnauthorizedAccessException("Student profile not found."));
            if (student.getDivision() == null || !student.getDivision().getId().equals(note.getDivision().getId())) {
                throw new UnauthorizedAccessException("Note belongs to another division.");
            }
            return;
        }

        throw new UnauthorizedAccessException("Unauthenticated request.");
    }

    private CourseNoteDTO mapToDTO(CourseNote n) {
        CourseNoteDTO dto = new CourseNoteDTO();
        dto.setId(n.getId());
        dto.setFacultyId(n.getFaculty().getId());
        dto.setFacultyName(n.getFaculty().getFullName());
        dto.setFacultyIdNumber(n.getFaculty().getUsername());
        if (n.getCourse() != null) {
            dto.setCourseId(n.getCourse().getId());
            dto.setCourseName(n.getCourse().getCourseName());
            dto.setCourseCode(n.getCourse().getCourseCode());
        }
        if (n.getSemester() != null) {
            dto.setSemesterId(n.getSemester().getId());
            dto.setSemesterNumber(n.getSemester().getSemesterNumber());
        }
        if (n.getDivision() != null) {
            dto.setDivisionId(n.getDivision().getId());
            dto.setDivisionName(n.getDivision().getDivisionName());
        }
        if (n.getSubject() != null) {
            dto.setSubjectId(n.getSubject().getId());
            dto.setSubjectCode(n.getSubject().getSubjectCode());
            dto.setSubjectName(n.getSubject().getSubjectName());
        }
        dto.setTitle(n.getTitle());
        dto.setDescription(n.getDescription());
        dto.setFileName(n.getFileName());
        dto.setFileSize(n.getFileSize());
        dto.setContentType(n.getContentType());
        dto.setUploadedAt(n.getUploadedAt());
        return dto;
    }
}
