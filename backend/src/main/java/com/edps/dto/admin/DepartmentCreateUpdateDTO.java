package com.edps.dto.admin;

import javax.validation.constraints.NotBlank;
import java.io.Serializable;

public class DepartmentCreateUpdateDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @NotBlank(message = "Department code is required")
    private String departmentCode;

    @NotBlank(message = "Department name is required")
    private String departmentName;

    private String description;

    public DepartmentCreateUpdateDTO() {}

    public String getDepartmentCode() {
        return departmentCode;
    }

    public void setDepartmentCode(String departmentCode) {
        this.departmentCode = departmentCode;
    }

    public String getDepartmentName() {
        return departmentName;
    }

    public void setDepartmentName(String departmentName) {
        this.departmentName = departmentName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
