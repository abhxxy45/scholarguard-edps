package com.edps.dto.admin;

import com.edps.entity.enums.AccountStatus;

import java.io.Serializable;

public class UserStatusUpdateDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private AccountStatus status;
    private Boolean active;

    public UserStatusUpdateDTO() {}

    public AccountStatus getStatus() {
        if (status == null && active != null) {
            return active ? AccountStatus.ACTIVE : AccountStatus.INACTIVE;
        }
        return status;
    }

    public void setStatus(AccountStatus status) {
        this.status = status;
        if (status != null) {
            this.active = (status == AccountStatus.ACTIVE);
        }
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
        if (active != null && this.status == null) {
            this.status = active ? AccountStatus.ACTIVE : AccountStatus.INACTIVE;
        }
    }
}
