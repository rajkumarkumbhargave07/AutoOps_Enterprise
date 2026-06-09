package com.example.AutoOps.topology;

import java.util.List;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/entities")
public class EntityController {

    private final EntityService entityService;

    public EntityController(EntityService entityService) {
        this.entityService = entityService;
    }

    @PostMapping
    public ResponseEntity<EntityDto> createEntity(@Valid @RequestBody EntityRequest request) {
        EntityDto created = entityService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    public List<EntityDto> getAllEntities() {
        return entityService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<EntityDto> getEntityById(@PathVariable Long id) {
        return ResponseEntity.ok(entityService.findById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<EntityDto> updateEntity(@PathVariable Long id, @Valid @RequestBody EntityRequest request) {
        return ResponseEntity.ok(entityService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEntity(@PathVariable Long id) {
        entityService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
