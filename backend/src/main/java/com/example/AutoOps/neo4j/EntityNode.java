package com.example.AutoOps.neo4j;

import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;

import org.springframework.data.neo4j.core.schema.CompositeProperty;
import org.springframework.data.neo4j.core.schema.GeneratedValue;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;
import org.springframework.data.neo4j.core.schema.Relationship;

@Node("Entity")
public class EntityNode {

    @Id
    @GeneratedValue
    private Long id;

    private String name;

    private String caption;

    private EntityType type;

    @CompositeProperty(prefix = "attr")
    private Map<String, String> attributes = new HashMap<>();

    @Relationship(type = "CONTAINS", direction = Relationship.Direction.OUTGOING)
    private Set<EntityNode> children = new LinkedHashSet<>();

    public EntityNode() {
    }

    public EntityNode(String name, String caption, EntityType type) {
        this.name = name;
        this.caption = caption;
        this.type = type;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public Map<String, String> getAttributes() {
        return attributes;
    }

    public void setAttributes(Map<String, String> attributes) {
        this.attributes = attributes != null ? attributes : new HashMap<>();
    }

    public Set<EntityNode> getChildren() {
        return children;
    }

    public void setChildren(Set<EntityNode> children) {
        this.children = children;
    }

    public void addChild(EntityNode child) {
        this.children.add(child);
    }
}
