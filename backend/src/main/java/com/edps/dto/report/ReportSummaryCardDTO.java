package com.edps.dto.report;

import java.io.Serializable;

public class ReportSummaryCardDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private String label;
    private String value;
    private String detail;
    private String badgeType; // SUCCESS, WARNING, DANGER, INFO, PRIMARY

    public ReportSummaryCardDTO() {}

    public ReportSummaryCardDTO(String label, String value, String detail, String badgeType) {
        this.label = label;
        this.value = value;
        this.detail = detail;
        this.badgeType = badgeType;
    }

    public String getLabel() {
        return label;
    }

    public void setLabel(String label) {
        this.label = label;
    }

    public String getValue() {
        return value;
    }

    public void setValue(String value) {
        this.value = value;
    }

    public String getDetail() {
        return detail;
    }

    public void setDetail(String detail) {
        this.detail = detail;
    }

    public String getBadgeType() {
        return badgeType;
    }

    public void setBadgeType(String badgeType) {
        this.badgeType = badgeType;
    }
}
