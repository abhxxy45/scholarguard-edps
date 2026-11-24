package com.edps.dto.recommendation;

import java.io.Serializable;
import javax.validation.constraints.NotBlank;

public class RecommendationStatusUpdateDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    @NotBlank(message = "Status is required")
    private String status;

    public RecommendationStatusUpdateDTO() {}

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
