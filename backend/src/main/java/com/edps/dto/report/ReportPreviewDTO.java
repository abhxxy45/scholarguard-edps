package com.edps.dto.report;

import com.edps.entity.enums.ReportType;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class ReportPreviewDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private ReportType reportType;
    private String title;
    private String subtitle;
    private String generatedAt;
    private String generatedBy;
    private Map<String, String> metadata = new LinkedHashMap<>();
    private List<ReportSummaryCardDTO> summaryCards = new ArrayList<>();
    private List<String> tableHeaders = new ArrayList<>();
    private List<List<String>> tableRows = new ArrayList<>();
    private String remarks;

    public ReportPreviewDTO() {}

    public ReportType getReportType() {
        return reportType;
    }

    public void setReportType(ReportType reportType) {
        this.reportType = reportType;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getSubtitle() {
        return subtitle;
    }

    public void setSubtitle(String subtitle) {
        this.subtitle = subtitle;
    }

    public String getGeneratedAt() {
        return generatedAt;
    }

    public void setGeneratedAt(String generatedAt) {
        this.generatedAt = generatedAt;
    }

    public String getGeneratedBy() {
        return generatedBy;
    }

    public void setGeneratedBy(String generatedBy) {
        this.generatedBy = generatedBy;
    }

    public Map<String, String> getMetadata() {
        return metadata;
    }

    public void setMetadata(Map<String, String> metadata) {
        this.metadata = metadata;
    }

    public List<ReportSummaryCardDTO> getSummaryCards() {
        return summaryCards;
    }

    public void setSummaryCards(List<ReportSummaryCardDTO> summaryCards) {
        this.summaryCards = summaryCards;
    }

    public List<String> getTableHeaders() {
        return tableHeaders;
    }

    public void setTableHeaders(List<String> tableHeaders) {
        this.tableHeaders = tableHeaders;
    }

    public List<List<String>> getTableRows() {
        return tableRows;
    }

    public void setTableRows(List<List<String>> tableRows) {
        this.tableRows = tableRows;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }
}
