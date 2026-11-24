package com.edps.service;

import com.edps.dto.report.ReportPreviewDTO;

import java.io.ByteArrayOutputStream;

public interface PdfReportGeneratorService {

    /**
     * Generates a clean, professional multi-page PDF document from structured report data.
     *
     * @param reportData the structured preview/report data compiled from real database records
     * @return byte array containing the valid PDF document
     */
    byte[] generatePdf(ReportPreviewDTO reportData);
}
