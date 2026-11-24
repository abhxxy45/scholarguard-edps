package com.edps.dto.attendance;

import javax.validation.constraints.NotNull;
import java.io.Serializable;

public class VerifyLocationRequestDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @NotNull(message = "Latitude is required for Radar verification")
    private Double latitude;

    @NotNull(message = "Longitude is required for Radar verification")
    private Double longitude;

    private Double accuracy;

    private String sessionCode;

    public VerifyLocationRequestDTO() {}

    public VerifyLocationRequestDTO(Double latitude, Double longitude, Double accuracy, String sessionCode) {
        this.latitude = latitude;
        this.longitude = longitude;
        this.accuracy = accuracy;
        this.sessionCode = sessionCode;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public Double getAccuracy() {
        return accuracy;
    }

    public void setAccuracy(Double accuracy) {
        this.accuracy = accuracy;
    }

    public String getSessionCode() {
        return sessionCode;
    }

    public void setSessionCode(String sessionCode) {
        this.sessionCode = sessionCode;
    }
}
