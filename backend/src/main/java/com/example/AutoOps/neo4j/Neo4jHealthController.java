package com.example.AutoOps.neo4j;

import org.neo4j.driver.Driver;
import org.neo4j.driver.Session;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class Neo4jHealthController {

    private final Driver driver;

    public Neo4jHealthController(Driver driver) {
        this.driver = driver;
    }

    @GetMapping("/neo4j/health")
    public Neo4jHealth health() {
        try (Session session = driver.session()) {
            var result = session.run("RETURN 1 AS ping");
            int ping = result.single().get("ping").asInt();
            return new Neo4jHealth(ping == 1 ? "UP" : "DOWN", ping);
        }
    }

    public record Neo4jHealth(String status, int ping) {
    }
}
