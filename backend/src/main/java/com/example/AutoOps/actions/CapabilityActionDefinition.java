package com.example.AutoOps.actions;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.util.List;

@Entity
@Table(name = "capability_action_definitions")
public class CapabilityActionDefinition {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String actionId;

    @Column(name = "display_name")
    private String displayName;

    private String language;

    @Column(name = "entity_type")
    private String entityType;

    @Column(length = 5000)
    private String script;

    @Column(length = 2000)
    private String inputs;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "capability_metadata_id", nullable = false)
    private CapabilityMetadata capabilityMetadata;

    public CapabilityActionDefinition() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getActionId() {
        return actionId;
    }

    public void setActionId(String actionId) {
        this.actionId = actionId;
    }

    public String getDisplayName() {
        return displayName;
    }

    public void setDisplayName(String displayName) {
        this.displayName = displayName;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }

    public String getEntityType() {
        return entityType;
    }

    public void setEntityType(String entityType) {
        this.entityType = entityType;
    }

    public String getScript() {
        return script;
    }

    public void setScript(String script) {
        this.script = script;
    }

    public String getInputs() {
        return inputs;
    }

    public void setInputs(String inputs) {
        this.inputs = inputs;
    }

    public CapabilityMetadata getCapabilityMetadata() {
        return capabilityMetadata;
    }

    public void setCapabilityMetadata(CapabilityMetadata capabilityMetadata) {
        this.capabilityMetadata = capabilityMetadata;
    }
}
