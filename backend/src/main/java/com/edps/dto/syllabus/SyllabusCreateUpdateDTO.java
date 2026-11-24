package com.edps.dto.syllabus;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Size;
import java.io.Serializable;
import java.util.ArrayList;
import java.util.List;

public class SyllabusCreateUpdateDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    @NotNull(message = "Subject ID is required")
    private Long subjectId;

    @NotBlank(message = "Syllabus title is required")
    @Size(max = 200, message = "Title cannot exceed 200 characters")
    private String title;

    private String description;
    private String academicYear = "2026-2027";
    private String version = "1.0";
    private String status = "ACTIVE";
    private String documentUrl;

    private List<UnitCreateUpdateDTO> units = new ArrayList<>();

    public SyllabusCreateUpdateDTO() {
    }

    public Long getSubjectId() {
        return subjectId;
    }

    public void setSubjectId(Long subjectId) {
        this.subjectId = subjectId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getAcademicYear() {
        return academicYear;
    }

    public void setAcademicYear(String academicYear) {
        this.academicYear = academicYear;
    }

    public String getVersion() {
        return version;
    }

    public void setVersion(String version) {
        this.version = version;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getDocumentUrl() {
        return documentUrl;
    }

    public void setDocumentUrl(String documentUrl) {
        this.documentUrl = documentUrl;
    }

    public List<UnitCreateUpdateDTO> getUnits() {
        return units;
    }

    public void setUnits(List<UnitCreateUpdateDTO> units) {
        this.units = units;
    }

    public static class UnitCreateUpdateDTO implements Serializable {
        private static final long serialVersionUID = 1L;

        private Integer unitNumber;
        private String unitTitle;
        private String description;
        private Integer hours = 0;
        private Integer displayOrder = 1;
        private List<TopicCreateUpdateDTO> topics = new ArrayList<>();

        public UnitCreateUpdateDTO() {
        }

        public Integer getUnitNumber() {
            return unitNumber;
        }

        public void setUnitNumber(Integer unitNumber) {
            this.unitNumber = unitNumber;
        }

        public String getUnitTitle() {
            return unitTitle;
        }

        public void setUnitTitle(String unitTitle) {
            this.unitTitle = unitTitle;
        }

        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }

        public Integer getHours() {
            return hours;
        }

        public void setHours(Integer hours) {
            this.hours = hours;
        }

        public Integer getDisplayOrder() {
            return displayOrder;
        }

        public void setDisplayOrder(Integer displayOrder) {
            this.displayOrder = displayOrder;
        }

        public List<TopicCreateUpdateDTO> getTopics() {
            return topics;
        }

        public void setTopics(List<TopicCreateUpdateDTO> topics) {
            this.topics = topics;
        }
    }

    public static class TopicCreateUpdateDTO implements Serializable {
        private static final long serialVersionUID = 1L;

        private String topicTitle;
        private String description;
        private Integer displayOrder = 1;

        public TopicCreateUpdateDTO() {
        }

        public String getTopicTitle() {
            return topicTitle;
        }

        public void setTopicTitle(String topicTitle) {
            this.topicTitle = topicTitle;
        }

        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }

        public Integer getDisplayOrder() {
            return displayOrder;
        }

        public void setDisplayOrder(Integer displayOrder) {
            this.displayOrder = displayOrder;
        }
    }
}
