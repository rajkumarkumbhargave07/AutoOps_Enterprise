CREATE TABLE operation_summary (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT,
    username VARCHAR(255),
    entity_id BIGINT,
    entity_name VARCHAR(255),
    action_name VARCHAR(255) NOT NULL,
    action_status VARCHAR(50) DEFAULT 'SUCCESS',
    performed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    CONSTRAINT fk_operation_summary_user
        FOREIGN KEY (user_id)
        REFERENCES users (id)
        ON DELETE SET NULL
);