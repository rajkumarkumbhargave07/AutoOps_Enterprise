CREATE TABLE action_executions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT,
    username VARCHAR(255),
    entity_id BIGINT,
    entity_name VARCHAR(255),
    action_id VARCHAR(255),
    action_name VARCHAR(255) NOT NULL,
    action_type VARCHAR(100),
    request_payload TEXT,
    response_payload TEXT,
    status VARCHAR(50) DEFAULT 'PENDING',
    error_message TEXT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_action_executions_user
        FOREIGN KEY (user_id)
        REFERENCES users (id)
        ON DELETE SET NULL
);