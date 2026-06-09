package com.example.AutoOps.topology;

public class EntityNotFoundException extends RuntimeException {

    public EntityNotFoundException(Long id) {
        super("Entity not found with id: " + id);
    }
}
