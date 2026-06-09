package com.example.AutoOps.topology;

import java.util.List;
import com.example.AutoOps.neo4j.EntityType;

public record EntityDto(
        Long id,
        String name,
        String caption,
        EntityType type,
        List<Long> childrenIds) {
}
