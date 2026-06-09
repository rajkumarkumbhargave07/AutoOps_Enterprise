package com.example.AutoOps.neo4j;

import org.springframework.data.neo4j.repository.Neo4jRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface Neo4jNodeRepository extends Neo4jRepository<Neo4jNode, Long> {
}
