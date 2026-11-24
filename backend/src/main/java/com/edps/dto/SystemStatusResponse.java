package com.edps.dto;

import java.util.List;
import java.util.Map;

/**
 * Data Transfer Object for system health & architectural status.
 */
public class SystemStatusResponse {

    private String status;
    private String application;
    private String version;
    private String database;
    private boolean databaseConnected;
    private List<String> preparedRoles;
    private Map<String, String> components;
    private String timestamp;

    public SystemStatusResponse() {
    }

    public SystemStatusResponse(String status, String application, String version, String database,
                                boolean databaseConnected, List<String> preparedRoles,
                                Map<String, String> components, String timestamp) {
        this.status = status;
        this.application = application;
        this.version = version;
        this.database = database;
        this.databaseConnected = databaseConnected;
        this.preparedRoles = preparedRoles;
        this.components = components;
        this.timestamp = timestamp;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getApplication() {
        return application;
    }

    public void setApplication(String application) {
        this.application = application;
    }

    public String getVersion() {
        return version;
    }

    public void setVersion(String version) {
        this.version = version;
    }

    public String getDatabase() {
        return database;
    }

    public void setDatabase(String database) {
        this.database = database;
    }

    public boolean isDatabaseConnected() {
        return databaseConnected;
    }

    public void setDatabaseConnected(boolean databaseConnected) {
        this.databaseConnected = databaseConnected;
    }

    public List<String> getPreparedRoles() {
        return preparedRoles;
    }

    public void setPreparedRoles(List<String> preparedRoles) {
        this.preparedRoles = preparedRoles;
    }

    public Map<String, String> getComponents() {
        return components;
    }

    public void setComponents(Map<String, String> components) {
        this.components = components;
    }

    public String getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(String timestamp) {
        this.timestamp = timestamp;
    }
}
