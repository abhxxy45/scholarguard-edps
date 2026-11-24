package com.edps.dto.notification;

import javax.validation.constraints.NotBlank;
import java.io.Serializable;

/**
 * Payload for faculty notices broadcast to assigned class or individual authorized student.
 */
public class SendNoticeRequestDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @NotBlank(message = "Notice title is required")
    private String title;

    @NotBlank(message = "Notice message is required")
    private String message;

    @NotBlank(message = "Recipient type must be CLASS or STUDENT")
    private String recipientType; // "CLASS" or "STUDENT"

    private Long studentId; // Required if recipientType == "STUDENT"

    private Long divisionId; // Optional: specify target division for CLASS broadcast

    public SendNoticeRequestDTO() {
    }

    public SendNoticeRequestDTO(String title, String message, String recipientType, Long studentId) {
        this.title = title;
        this.message = message;
        this.recipientType = recipientType;
        this.studentId = studentId;
    }

    public SendNoticeRequestDTO(String title, String message, String recipientType, Long studentId, Long divisionId) {
        this.title = title;
        this.message = message;
        this.recipientType = recipientType;
        this.studentId = studentId;
        this.divisionId = divisionId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getRecipientType() {
        return recipientType;
    }

    public void setRecipientType(String recipientType) {
        this.recipientType = recipientType;
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public Long getDivisionId() {
        return divisionId;
    }

    public void setDivisionId(Long divisionId) {
        this.divisionId = divisionId;
    }
}
