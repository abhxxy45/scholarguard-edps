package com.edps.dto.syllabus;

import java.io.Serializable;

public class SyllabusTopicDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;
    private Long unitId;
    private String topicTitle;
    private String description;
    private Integer displayOrder = 1;

    public SyllabusTopicDTO() {
    }

    public SyllabusTopicDTO(Long id, Long unitId, String topicTitle, String description, Integer displayOrder) {
        this.id = id;
        this.unitId = unitId;
        this.topicTitle = topicTitle;
        this.description = description;
        this.displayOrder = displayOrder;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUnitId() {
        return unitId;
    }

    public void setUnitId(Long unitId) {
        this.unitId = unitId;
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
