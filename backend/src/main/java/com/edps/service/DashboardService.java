package com.edps.service;

import com.edps.dto.dashboard.AdminDashboardDTO;
import com.edps.dto.dashboard.FacultyDashboardDTO;
import com.edps.dto.dashboard.StudentDashboardDTO;

public interface DashboardService {

    AdminDashboardDTO getAdminDashboard();

    FacultyDashboardDTO getFacultyDashboard(Long facultyUserId);

    FacultyDashboardDTO getFacultyDashboard(Long facultyUserId, Long divisionId);

    StudentDashboardDTO getStudentDashboard(Long studentUserId);
}
