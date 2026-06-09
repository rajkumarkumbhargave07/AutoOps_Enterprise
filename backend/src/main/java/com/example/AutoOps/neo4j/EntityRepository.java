package com.example.AutoOps.neo4j;

import java.util.Optional;

import org.springframework.data.neo4j.repository.Neo4jRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface EntityRepository extends Neo4jRepository<EntityNode, Long> {

    Optional<EntityNode> findByName(String name);
}
