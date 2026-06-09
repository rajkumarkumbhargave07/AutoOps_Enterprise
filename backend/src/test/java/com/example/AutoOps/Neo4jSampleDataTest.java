package com.example.AutoOps;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.AutoOps.neo4j.EntityRepository;
import com.example.AutoOps.neo4j.EntityNode;
import com.example.AutoOps.neo4j.EntityType;

import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.Assumptions;
import org.junit.jupiter.api.Test;
import org.neo4j.driver.Driver;
import org.neo4j.driver.Session;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = "autoops.neo4j.bootstrap.enabled=false")
class Neo4jSampleDataTest {

    @Autowired
    private EntityRepository entityRepository;

    @Autowired
    private Driver driver;

    @Test
    void entityHierarchyCanBePersisted() {
        Assumptions.assumeTrue(isNeo4jAvailable(), "Neo4j is not available on localhost:7687");

        String groupName = "Group-" + UUID.randomUUID();
        EntityNode child = new EntityNode("Application-" + UUID.randomUUID(), "Application container",
                EntityType.APPLICATION);
        EntityNode group = new EntityNode(groupName, "Root entity group", EntityType.GROUP);
        group.addChild(child);
        entityRepository.save(group);

        Optional<EntityNode> groupNode = entityRepository.findByName(groupName);
        assertThat(groupNode).isPresent();
        assertThat(groupNode.get().getChildren()).hasSizeGreaterThanOrEqualTo(1);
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
