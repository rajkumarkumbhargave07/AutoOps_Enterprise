package com.example.AutoOps.neo4j;

import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.GeneratedValue;
import org.springframework.data.neo4j.core.schema.Node;

@Node("SampleNode")
public class Neo4jNode {

    @Id
    @GeneratedValue
    private Long id;

    private String name;

    public Neo4jNode() {
    }

    public Neo4jNode(String name) {
        this.name = name;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }
}
