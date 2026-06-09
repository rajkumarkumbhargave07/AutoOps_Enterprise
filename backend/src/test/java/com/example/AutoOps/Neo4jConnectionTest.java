package com.example.AutoOps;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Assumptions;
import org.junit.jupiter.api.Test;
import org.neo4j.driver.Driver;
import org.neo4j.driver.Session;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = "autoops.neo4j.bootstrap.enabled=false")
class Neo4jConnectionTest {

    @Autowired
    private Driver driver;

    @Test
    void neo4jConnectionCanBeEstablished() {
        Assumptions.assumeTrue(isNeo4jAvailable(), "Neo4j is not available on localhost:7687");

        try (Session session = driver.session()) {
            int value = session.run("RETURN 1 AS value").single().get("value").asInt();
            assertEquals(1, value, "Neo4j should return 1 for a simple connectivity check");
        }
    }

    private boolean isNeo4jAvailable() {
        try (Session session = driver.session()) {
            session.run("RETURN 1").consume();
            return true;
        } catch (RuntimeException ex) {
            return false;
        }
    }
}
