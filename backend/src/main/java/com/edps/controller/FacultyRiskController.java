package com.edps.controller;

import com.edps.dto.faculty.FacultyRiskStudentDTO;
import com.edps.entity.User;
import com.edps.exception.ResourceNotFoundException;
import com.edps.repository.UserRepository;
import com.edps.service.FacultyRiskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/faculty/risk")
public class FacultyRiskController {

    @Autowired
    private FacultyRiskService facultyRiskService;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/students")
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<List<FacultyRiskStudentDTO>> getRiskRoster(
            @RequestParam(required = false) Long divisionId,
            Authentication authentication) {
        User faculty = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", authentication.getName()));
        return ResponseEntity.ok(facultyRiskService.getRiskRoster(faculty.getId(), divisionId));
    }
}
