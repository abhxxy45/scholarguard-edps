package com.edps.service;

import com.edps.dto.report.ReportPreviewDTO;
import com.edps.dto.report.ReportRequestDTO;
import com.edps.entity.User;

import java.util.List;
import java.util.Map;

public interface ReportService {

    /**
     * Retrieves available report types and descriptions permitted for the authenticated user's role.
     */
    List<Map<String, Object>> getAvailableReportTypes(User currentUser);

    /**
     * Compiles an interactive report preview from real database records based on request parameters.
     */
    ReportPreviewDTO generateReportPreview(ReportRequestDTO request, User currentUser);

    /**
     * Generates a downloadable PDF byte array for the requested report.
     */
    byte[] generateReportPdf(ReportRequestDTO request, User currentUser);
}
