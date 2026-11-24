package com.edps.service;

import com.edps.dto.academic.*;

import java.util.List;

public interface AcademicStructureService {

    List<DepartmentDTO> getAllDepartments();

    DepartmentDTO getDepartmentById(Long id);

    List<CourseDTO> getCoursesByDepartment(Long departmentId);

    CourseDTO getCourseById(Long id);

    List<SemesterDTO> getSemestersByCourse(Long courseId);

    SemesterDTO getSemesterById(Long id);

    List<DivisionDTO> getDivisionsBySemester(Long semesterId);

    DivisionDTO getDivisionById(Long id);

    List<SemesterDTO> getAllSemesters();

    AcademicStructureDTO getFullAcademicStructure();
}
