package com.edps.controller;

import com.edps.dto.report.ReportPreviewDTO;
import com.edps.dto.report.ReportRequestDTO;
import com.edps.entity.User;
import com.edps.entity.enums.ReportType;
import com.edps.exception.ResourceNotFoundException;
import com.edps.repository.UserRepository;
import com.edps.service.ReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
@PreAuthorize("isAuthenticated()")
public class ReportController {

    @Autowired
    private ReportService reportService;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/types")
    public ResponseEntity<List<Map<String, Object>>> getReportTypes(Authentication authentication) {
        User user = resolveUser(authentication);
        return ResponseEntity.ok(reportService.getAvailableReportTypes(user));
    }

    @PostMapping("/preview")
    public ResponseEntity<ReportPreviewDTO> generateReportPreview(
            @RequestBody ReportRequestDTO request,
            Authentication authentication) {
        User user = resolveUser(authentication);
        ReportPreviewDTO preview = reportService.generateReportPreview(request, user);
        return ResponseEntity.ok(preview);
    }

    @PostMapping("/pdf")
    public ResponseEntity<byte[]> generateReportPdf(
            @RequestBody ReportRequestDTO request,
            Authentication authentication) {
        User user = resolveUser(authentication);
        byte[] pdfBytes = reportService.generateReportPdf(request, user);

        String filename = "EDPS_" + (request.getReportType() != null ? request.getReportType().name() : "REPORT") + ".pdf";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", filename);
        headers.setContentLength(pdfBytes.length);

        return ResponseEntity.ok()
                .headers(headers)
                .body(pdfBytes);
    }

    @GetMapping("/pdf")
    public ResponseEntity<byte[]> generateReportPdfGet(
            @RequestParam(required = false) ReportType reportType,
            @RequestParam(required = false) Long studentId,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Long semesterId,
            Authentication authentication) {
        ReportRequestDTO request = new ReportRequestDTO();
        request.setReportType(reportType != null ? reportType : ReportType.STUDENT_PERFORMANCE);
        request.setStudentId(studentId);
        request.setDepartmentId(departmentId);
        request.setSemesterId(semesterId);

        return generateReportPdf(request, authentication);
    }

    private User resolveUser(Authentication authentication) {
        String username = authentication.getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));
    }
}
