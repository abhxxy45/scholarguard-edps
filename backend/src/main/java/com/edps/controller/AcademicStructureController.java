package com.edps.controller;

import com.edps.dto.academic.*;
import com.edps.dto.auth.ApiResponse;
import com.edps.service.AcademicStructureService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/academic")
@PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'STUDENT')")
public class AcademicStructureController {

    @Autowired
    private AcademicStructureService academicStructureService;

    @GetMapping("/departments")
    public ResponseEntity<List<DepartmentDTO>> getAllDepartments() {
        return ResponseEntity.ok(academicStructureService.getAllDepartments());
    }

    @GetMapping("/departments/{id}")
    public ResponseEntity<DepartmentDTO> getDepartmentById(@PathVariable Long id) {
        return ResponseEntity.ok(academicStructureService.getDepartmentById(id));
    }

    @GetMapping("/departments/{id}/courses")
    public ResponseEntity<List<CourseDTO>> getCoursesByDepartment(@PathVariable Long id) {
        return ResponseEntity.ok(academicStructureService.getCoursesByDepartment(id));
    }

    @GetMapping("/courses/{id}")
    public ResponseEntity<CourseDTO> getCourseById(@PathVariable Long id) {
        return ResponseEntity.ok(academicStructureService.getCourseById(id));
    }

    @GetMapping("/semesters")
    public ResponseEntity<List<SemesterDTO>> getAllSemesters() {
        return ResponseEntity.ok(academicStructureService.getAllSemesters());
    }

    @GetMapping("/courses/{id}/semesters")
    public ResponseEntity<List<SemesterDTO>> getSemestersByCourse(@PathVariable Long id) {
        return ResponseEntity.ok(academicStructureService.getSemestersByCourse(id));
    }

    @GetMapping("/semesters/{id}")
    public ResponseEntity<SemesterDTO> getSemesterById(@PathVariable Long id) {
        return ResponseEntity.ok(academicStructureService.getSemesterById(id));
    }

    @GetMapping("/semesters/{id}/divisions")
    public ResponseEntity<List<DivisionDTO>> getDivisionsBySemester(@PathVariable Long id) {
        return ResponseEntity.ok(academicStructureService.getDivisionsBySemester(id));
    }

    @GetMapping("/divisions/{id}")
    public ResponseEntity<DivisionDTO> getDivisionById(@PathVariable Long id) {
        return ResponseEntity.ok(academicStructureService.getDivisionById(id));
    }

    @GetMapping("/structure")
    public ResponseEntity<AcademicStructureDTO> getFullAcademicStructure() {
        return ResponseEntity.ok(academicStructureService.getFullAcademicStructure());
    }
}
