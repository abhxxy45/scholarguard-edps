package com.edps.dto.prediction;

import com.edps.entity.enums.RiskCategory;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class PredictionHistoryDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;
    private Long studentId;
    private String studentName;
    private String enrollmentNumber;

    @JsonProperty("dropout_probability")
    private BigDecimal dropoutProbability;

    @JsonProperty("risk_category")
    private RiskCategory riskCategory;

    @JsonProperty("model_version")
    private String modelVersion;

    @JsonProperty("prediction_date")
    private LocalDateTime predictionDate;

    private String notes;

    public PredictionHistoryDTO() {
    }

    public PredictionHistoryDTO(Long id, Long studentId, String studentName, String enrollmentNumber,
                                BigDecimal dropoutProbability, RiskCategory riskCategory,
                                String modelVersion, LocalDateTime predictionDate, String notes) {
        this.id = id;
        this.studentId = studentId;
        this.studentName = studentName;
        this.enrollmentNumber = enrollmentNumber;
        this.dropoutProbability = dropoutProbability;
        this.riskCategory = riskCategory;
        this.modelVersion = modelVersion;
        this.predictionDate = predictionDate;
        this.notes = notes;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getEnrollmentNumber() {
        return enrollmentNumber;
    }

    public void setEnrollmentNumber(String enrollmentNumber) {
        this.enrollmentNumber = enrollmentNumber;
    }

    public BigDecimal getDropoutProbability() {
        return dropoutProbability;
    }

    public void setDropoutProbability(BigDecimal dropoutProbability) {
        this.dropoutProbability = dropoutProbability;
    }

    public RiskCategory getRiskCategory() {
        return riskCategory;
    }

    public void setRiskCategory(RiskCategory riskCategory) {
        this.riskCategory = riskCategory;
    }

    public String getModelVersion() {
        return modelVersion;
    }

    public void setModelVersion(String modelVersion) {
        this.modelVersion = modelVersion;
    }

    public LocalDateTime getPredictionDate() {
        return predictionDate;
    }

    public void setPredictionDate(LocalDateTime predictionDate) {
        this.predictionDate = predictionDate;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
