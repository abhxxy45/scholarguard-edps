package com.edps.entity;

import com.edps.entity.enums.PredictionStatus;
import com.edps.entity.enums.RiskCategory;

import javax.persistence.*;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@Table(name = "ml_predictions")
public class MLPrediction implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Column(name = "prediction_date", updatable = false)
    private LocalDateTime predictionDate;

    @Column(name = "dropout_probability", nullable = false, precision = 5, scale = 4)
    private BigDecimal dropoutProbability;

    @Enumerated(EnumType.STRING)
    @Column(name = "risk_category", nullable = false, length = 20)
    private RiskCategory riskCategory;

    @Column(name = "model_version", nullable = false, length = 50)
    private String modelVersion;

    @Enumerated(EnumType.STRING)
    @Column(name = "prediction_status", nullable = false, length = 30)
    private PredictionStatus predictionStatus = PredictionStatus.ACTIVE;

    @Column(name = "feature_importance_json", columnDefinition = "TEXT")
    private String featureImportanceJson;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    public MLPrediction() {
    }

    public MLPrediction(Student student, BigDecimal dropoutProbability, RiskCategory riskCategory,
                        String modelVersion, PredictionStatus predictionStatus,
                        String featureImportanceJson, String notes) {
        this.student = student;
        this.dropoutProbability = dropoutProbability;
        this.riskCategory = riskCategory;
        this.modelVersion = modelVersion;
        this.predictionStatus = predictionStatus != null ? predictionStatus : PredictionStatus.ACTIVE;
        this.featureImportanceJson = featureImportanceJson;
        this.notes = notes;
    }

    @PrePersist
    protected void onCreate() {
        this.predictionDate = LocalDateTime.now();
        if (this.predictionStatus == null) {
            this.predictionStatus = PredictionStatus.ACTIVE;
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Student getStudent() {
        return student;
    }

    public void setStudent(Student student) {
        this.student = student;
    }

    public LocalDateTime getPredictionDate() {
        return predictionDate;
    }

    public void setPredictionDate(LocalDateTime predictionDate) {
        this.predictionDate = predictionDate;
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

    public PredictionStatus getPredictionStatus() {
        return predictionStatus;
    }

    public void setPredictionStatus(PredictionStatus predictionStatus) {
        this.predictionStatus = predictionStatus;
    }

    public String getFeatureImportanceJson() {
        return featureImportanceJson;
    }

    public void setFeatureImportanceJson(String featureImportanceJson) {
        this.featureImportanceJson = featureImportanceJson;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public RiskCategory getRiskLevel() {
        return this.riskCategory;
    }

    public String getModelName() {
        if (this.modelVersion == null || this.modelVersion.isEmpty()) {
            return "Machine Learning Classifier";
        }
        if (this.modelVersion.contains("KNN") || this.modelVersion.contains("K-Nearest")) {
            return "K-Nearest Neighbors (KNN)";
        }
        if (this.modelVersion.contains("RandomForest")) {
            return "Random Forest Classifier";
        }
        if (this.modelVersion.contains("DecisionTree")) {
            return "Decision Tree Classifier";
        }
        if (this.modelVersion.contains("LogisticRegression")) {
            return "Logistic Regression";
        }
        if (this.modelVersion.contains("NaiveBayes")) {
            return "Naive Bayes Classifier";
        }
        return "Machine Learning Classifier";
    }

    public String getExplanation() {
        return this.notes;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        MLPrediction that = (MLPrediction) o;
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
}
