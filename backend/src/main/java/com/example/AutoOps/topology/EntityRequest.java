package com.example.AutoOps.topology;

import java.util.List;
import java.util.Map;
import com.example.AutoOps.neo4j.EntityType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class EntityRequest {

    @NotBlank
    private String name;

    private String caption;

    @NotNull
    private EntityType type;

    private List<Long> childrenIds;

    private Map<String, String> attributes;

    public EntityRequest() {
    }

    public EntityRequest(String name, String caption, EntityType type, List<Long> childrenIds) {
        this.name = name;
        this.caption = caption;
        this.type = type;
        this.childrenIds = childrenIds;
    }

    public EntityRequest(String name, String caption, EntityType type, List<Long> childrenIds, Map<String, String> attributes) {
        this.name = name;
        this.caption = caption;
        this.type = type;
        this.childrenIds = childrenIds;
        this.attributes = attributes;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getCaption() {
        return caption;
    }

    public void setCaption(String caption) {
        this.caption = caption;
    }

    public EntityType getType() {
        return type;
    }

    public void setType(EntityType type) {
        this.type = type;
    }

    public List<Long> getChildrenIds() {
        return childrenIds;
    }

    public void setChildrenIds(List<Long> childrenIds) {
        this.childrenIds = childrenIds;
    }

    public Map<String, String> getAttributes() {
        return attributes;
    }

    public void setAttributes(Map<String, String> attributes) {
        this.attributes = attributes;
    }
}
