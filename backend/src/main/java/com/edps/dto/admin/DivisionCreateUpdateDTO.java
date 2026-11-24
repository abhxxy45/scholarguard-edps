package com.edps.dto.admin;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import java.io.Serializable;

public class DivisionCreateUpdateDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @NotNull(message = "Semester ID is required")
    private Long semesterId;

    @NotBlank(message = "Division name is required")
    private String divisionName;

    public DivisionCreateUpdateDTO() {}

    public Long getSemesterId() {
        return semesterId;
    }

    public void setSemesterId(Long semesterId) {
        this.semesterId = semesterId;
    }

    public String getDivisionName() {
        return divisionName;
    }

    public void setDivisionName(String divisionName) {
        this.divisionName = divisionName;
    }
}
