package com.edps.dto.syllabus;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.List;

public class SyllabusUnitDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;
    private Long syllabusId;
    private Integer unitNumber;
    private String unitTitle;
    private String description;
    private Integer hours = 0;
    private Integer displayOrder = 1;
    private List<SyllabusTopicDTO> topics = new ArrayList<>();

    public SyllabusUnitDTO() {
    }

    public SyllabusUnitDTO(Long id, Long syllabusId, Integer unitNumber, String unitTitle, String description,
                           Integer hours, Integer displayOrder, List<SyllabusTopicDTO> topics) {
        this.id = id;
        this.syllabusId = syllabusId;
        this.unitNumber = unitNumber;
        this.unitTitle = unitTitle;
        this.description = description;
        this.hours = hours != null ? hours : 0;
        this.displayOrder = displayOrder != null ? displayOrder : 1;
        this.topics = topics != null ? topics : new ArrayList<>();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getSyllabusId() {
        return syllabusId;
    }

    public void setSyllabusId(Long syllabusId) {
        this.syllabusId = syllabusId;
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

    public List<SyllabusTopicDTO> getTopics() {
        return topics;
    }

    public void setTopics(List<SyllabusTopicDTO> topics) {
        this.topics = topics;
    }
}
