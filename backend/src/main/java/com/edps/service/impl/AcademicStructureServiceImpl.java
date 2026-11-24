package com.edps.service.impl;

import com.edps.dto.academic.*;
import com.edps.entity.Course;
import com.edps.entity.Department;
import com.edps.entity.Division;
import com.edps.entity.Semester;
import com.edps.entity.Subject;
import com.edps.exception.ResourceNotFoundException;
import com.edps.repository.CourseRepository;
import com.edps.repository.DepartmentRepository;
import com.edps.repository.DivisionRepository;
import com.edps.repository.SemesterRepository;
import com.edps.repository.SubjectRepository;
import com.edps.service.AcademicStructureService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class AcademicStructureServiceImpl implements AcademicStructureService {

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private SemesterRepository semesterRepository;

    @Autowired
    private DivisionRepository divisionRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @Override
    public List<DepartmentDTO> getAllDepartments() {
        List<Department> departments = departmentRepository.findAll();
        List<DepartmentDTO> dtos = new ArrayList<>();
        for (Department dept : departments) {
            dtos.add(mapDepartmentToDTO(dept));
        }
        return dtos;
    }

    @Override
    public DepartmentDTO getDepartmentById(Long id) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", id));
        return mapDepartmentToDTO(dept);
    }

    @Override
    public List<CourseDTO> getCoursesByDepartment(Long departmentId) {
        if (!departmentRepository.existsById(departmentId)) {
            throw new ResourceNotFoundException("Department", "id", departmentId);
        }
        List<Course> courses = courseRepository.findByDepartmentId(departmentId);
        List<CourseDTO> dtos = new ArrayList<>();
        for (Course course : courses) {
            dtos.add(mapCourseToDTO(course));
        }
        return dtos;
    }

    @Override
    public CourseDTO getCourseById(Long id) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", id));
        return mapCourseToDTO(course);
    }

    @Override
    public List<SemesterDTO> getSemestersByCourse(Long courseId) {
        if (!courseRepository.existsById(courseId)) {
            throw new ResourceNotFoundException("Course", "id", courseId);
        }
        List<Semester> semesters = semesterRepository.findByCourseId(courseId);
        List<SemesterDTO> dtos = new ArrayList<>();
        for (Semester sem : semesters) {
            dtos.add(mapSemesterToDTO(sem));
        }
        return dtos;
    }

    @Override
    public SemesterDTO getSemesterById(Long id) {
        Semester sem = semesterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Semester", "id", id));
        return mapSemesterToDTO(sem);
    }

    @Override
    public List<DivisionDTO> getDivisionsBySemester(Long semesterId) {
        if (!semesterRepository.existsById(semesterId)) {
            throw new ResourceNotFoundException("Semester", "id", semesterId);
        }
        List<Division> divisions = divisionRepository.findBySemesterId(semesterId);
        List<DivisionDTO> dtos = new ArrayList<>();
        for (Division div : divisions) {
            dtos.add(mapDivisionToDTO(div));
        }
        return dtos;
    }

    @Override
    public DivisionDTO getDivisionById(Long id) {
        Division div = divisionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Division", "id", id));
        return mapDivisionToDTO(div);
    }

    @Override
    public AcademicStructureDTO getFullAcademicStructure() {
        List<DepartmentDTO> departments = getAllDepartments();

        List<Course> allCourses = courseRepository.findAll();
        List<CourseDTO> courses = new ArrayList<>();
        for (Course c : allCourses) {
            courses.add(mapCourseToDTO(c));
        }

        List<Semester> allSemesters = semesterRepository.findAll();
        List<SemesterDTO> semesters = new ArrayList<>();
        for (Semester s : allSemesters) {
            semesters.add(mapSemesterToDTO(s));
        }

        List<Division> allDivisions = divisionRepository.findAll();
        List<DivisionDTO> divisions = new ArrayList<>();
        for (Division d : allDivisions) {
            divisions.add(mapDivisionToDTO(d));
        }

        return new AcademicStructureDTO(departments, courses, semesters, divisions);
    }

    @Override
    public List<SemesterDTO> getAllSemesters() {
        List<Semester> allSemesters = semesterRepository.findAll();
        List<SemesterDTO> semesters = new ArrayList<>();
        for (Semester s : allSemesters) {
            semesters.add(mapSemesterToDTO(s));
        }
        return semesters;
    }

    private DepartmentDTO mapDepartmentToDTO(Department dept) {
        return new DepartmentDTO(dept.getId(), dept.getCode(), dept.getName(), dept.getDescription());
    }

    private CourseDTO mapCourseToDTO(Course course) {
        return new CourseDTO(
                course.getId(),
                course.getDepartment() != null ? course.getDepartment().getId() : null,
                course.getDepartment() != null ? course.getDepartment().getName() : null,
                course.getCourseCode(),
                course.getCourseName(),
                course.getTotalSemesters()
        );
    }

    private SemesterDTO mapSemesterToDTO(Semester sem) {
        SemesterDTO dto = new SemesterDTO(
                sem.getId(),
                sem.getCourse() != null ? sem.getCourse().getId() : null,
                sem.getCourse() != null ? sem.getCourse().getCourseName() : null,
                sem.getSemesterNumber(),
                sem.getAcademicYear(),
                sem.getTerm() != null ? sem.getTerm().name() : null
        );
        if (sem.getCourse() != null) {
            dto.setCourseCode(sem.getCourse().getCourseCode());
            if (sem.getCourse().getDepartment() != null) {
                dto.setDepartmentId(sem.getCourse().getDepartment().getId());
                dto.setDepartmentName(sem.getCourse().getDepartment().getName());
            }
        }
        if (sem.getId() != null && subjectRepository != null) {
            List<Subject> subjects = subjectRepository.findBySemesterId(sem.getId());
            dto.setCourseCount(subjects.size());
            dto.setSubjectCount(subjects.size());
            dto.setSubjects(subjects.stream().map(sub -> new SubjectDTO(
                    sub.getId(),
                    sem.getId(),
                    sem.getSemesterNumber(),
                    dto.getCourseName(),
                    dto.getCourseCode(),
                    dto.getDepartmentName(),
                    sub.getSubjectCode(),
                    sub.getSubjectName(),
                    sub.getCredits(),
                    sub.getCategory() != null ? sub.getCategory() : "Major",
                    sub.getElectiveGroup(),
                    sub.getIsPractical()
            )).collect(Collectors.toList()));
        }
        return dto;
    }

    private DivisionDTO mapDivisionToDTO(Division div) {
        DivisionDTO dto = new DivisionDTO(
                div.getId(),
                div.getSemester() != null ? div.getSemester().getId() : null,
                div.getSemester() != null ? div.getSemester().getSemesterNumber() : null,
                div.getDivisionName(),
                div.getRoomNumber()
        );
        if (div.getSemester() != null && div.getSemester().getCourse() != null) {
            dto.setCourseName(div.getSemester().getCourse().getCourseName());
            dto.setCourseCode(div.getSemester().getCourse().getCourseCode());
        }
        return dto;
    }
}
