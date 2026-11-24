package com.edps.dto.auth;

import java.io.Serializable;

public class ForgotPasswordResponse implements Serializable {

    private static final long serialVersionUID = 1L;

    private String message;
    private String resetToken;
    private long expiresInSeconds;

    public ForgotPasswordResponse() {
    }

    public ForgotPasswordResponse(String message, String resetToken, long expiresInSeconds) {
        this.message = message;
        this.resetToken = resetToken;
        this.expiresInSeconds = expiresInSeconds;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getResetToken() {
        return resetToken;
    }

    public void setResetToken(String resetToken) {
        this.resetToken = resetToken;
    }

    public long getExpiresInSeconds() {
        return expiresInSeconds;
    }

    public void setExpiresInSeconds(long expiresInSeconds) {
        this.expiresInSeconds = expiresInSeconds;
    }
}
