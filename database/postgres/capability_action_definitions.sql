CREATE TABLE capability_action_definitions (
    id BIGSERIAL PRIMARY KEY,
    action_id VARCHAR(255) NOT NULL,
    display_name VARCHAR(255),
    language VARCHAR(255),
    entity_type VARCHAR(255),
    script TEXT,
    inputs TEXT,
    capability_metadata_id BIGINT NOT NULL,
    CONSTRAINT fk_capability_action_definitions_metadata
        FOREIGN KEY (capability_metadata_id)
        REFERENCES capability_metadata (id)
);