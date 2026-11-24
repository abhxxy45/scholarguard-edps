package com.edps.dto.auth;

import java.io.Serializable;

public class LogoutResponse implements Serializable {

    private static final long serialVersionUID = 1L;

    private String message;

    public LogoutResponse() {
    }

    public LogoutResponse(String message) {
        this.message = message;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
