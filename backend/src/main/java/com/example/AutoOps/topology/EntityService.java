package com.example.AutoOps.topology;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.AutoOps.neo4j.EntityNode;
import com.example.AutoOps.neo4j.EntityRepository;

@Service
@Transactional
public class EntityService {

    private final EntityRepository entityRepository;

    public EntityService(EntityRepository entityRepository) {
        this.entityRepository = entityRepository;
    }

    public EntityDto create(EntityRequest request) {
        System.out.println("========== recieved to create ==========");
        
        EntityNode node = new EntityNode(request.getName(), request.getCaption(), request.getType());
        node.setAttributes(normalizeAttributes(request.getAttributes()));
        if (request.getChildrenIds() != null) {
            System.out.println("========== children ids: " + request.getChildrenIds() + " ==========");
            request.getChildrenIds().stream()
                    .map(this::loadExistingEntity)
                    .forEach(node::addChild);
        }
        return toDto(entityRepository.save(node));
    }

    @Transactional(readOnly = true)
    public List<EntityDto> findAll() {
        return entityRepository.findAll().stream().map(this::toDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public EntityDto findById(Long id) {
        return entityRepository.findById(id).map(this::toDto).orElseThrow(() -> new EntityNotFoundException(id));
    }

    public EntityDto update(Long id, EntityRequest request) {
        EntityNode existing = entityRepository.findById(id).orElseThrow(() -> new EntityNotFoundException(id));
        existing.setName(request.getName());
        existing.setCaption(request.getCaption());
        existing.setType(request.getType());
        existing.setAttributes(normalizeAttributes(request.getAttributes()));
        existing.getChildren().clear();
        if (request.getChildrenIds() != null) {
            request.getChildrenIds().stream()
                    .map(this::loadExistingEntity)
                    .forEach(existing::addChild);
        }
        return toDto(entityRepository.save(existing));
    }

    public void delete(Long id) {
        if (!entityRepository.existsById(id)) {
            throw new EntityNotFoundException(id);
        }
        entityRepository.deleteById(id);
    }

    private EntityNode loadExistingEntity(Long id) {
        return entityRepository.findById(id).orElseThrow(() -> new EntityNotFoundException(id));
    }

    private Map<String, String> normalizeAttributes(Map<String, String> attributes) {
        if (attributes == null || attributes.isEmpty()) {
            return new HashMap<>();
        }

        Map<String, String> normalized = new HashMap<>();
        attributes.forEach((key, value) -> {
            if (key != null && !key.isBlank() && value != null && !value.isBlank()) {
                normalized.put(key.trim(), value.trim());
            }
        });
        return normalized;
    }

    private EntityDto toDto(EntityNode entity) {
        List<Long> childrenIds = entity.getChildren().stream()
                .map(EntityNode::getId)
                .collect(Collectors.toList());
        return new EntityDto(
                entity.getId(),
                entity.getName(),
                entity.getCaption(),
                entity.getType(),
                childrenIds,
                entity.getAttributes());
    }
}
