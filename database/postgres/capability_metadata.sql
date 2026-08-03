CREATE TABLE capability_metadata (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    version VARCHAR(255) NOT NULL,
    entity_type VARCHAR(255),
    author VARCHAR(255),
    description TEXT,
    source_file VARCHAR(255),
    uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    object_key VARCHAR(255),
    status VARCHAR(255) NOT NULL DEFAULT 'UPLOADED'
);
