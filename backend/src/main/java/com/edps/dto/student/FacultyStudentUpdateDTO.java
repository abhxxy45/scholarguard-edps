package com.edps.dto.student;

import com.edps.entity.enums.FeeStatus;

import javax.validation.constraints.DecimalMin;
import java.io.Serializable;
import java.math.BigDecimal;

public class FacultyStudentUpdateDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long currentSemesterId;
    private Long divisionId;
    private FeeStatus feeStatus;

    @DecimalMin(value = "0.00", message = "Fee pending amount cannot be negative")
    private BigDecimal feePendingAmount;

    public FacultyStudentUpdateDTO() {
    }

    public FacultyStudentUpdateDTO(Long currentSemesterId, Long divisionId, FeeStatus feeStatus, BigDecimal feePendingAmount) {
        this.currentSemesterId = currentSemesterId;
        this.divisionId = divisionId;
        this.feeStatus = feeStatus;
        this.feePendingAmount = feePendingAmount;
    }

    public Long getCurrentSemesterId() {
        return currentSemesterId;
    }

    public void setCurrentSemesterId(Long currentSemesterId) {
        this.currentSemesterId = currentSemesterId;
    }

    public Long getDivisionId() {
        return divisionId;
    }

    public void setDivisionId(Long divisionId) {
        this.divisionId = divisionId;
    }

    public FeeStatus getFeeStatus() {
        return feeStatus;
    }

    public void setFeeStatus(FeeStatus feeStatus) {
        this.feeStatus = feeStatus;
    }

    public BigDecimal getFeePendingAmount() {
        return feePendingAmount;
    }

    public void setFeePendingAmount(BigDecimal feePendingAmount) {
        this.feePendingAmount = feePendingAmount;
    }
}
