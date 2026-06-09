package com.example.AutoOps.topology;

import java.util.List;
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

    public EntityRequest() {
    }

    public EntityRequest(String name, String caption, EntityType type, List<Long> childrenIds) {
        this.name = name;
        this.caption = caption;
        this.type = type;
        this.childrenIds = childrenIds;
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
}
