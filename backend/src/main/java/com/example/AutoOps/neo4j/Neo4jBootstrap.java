package com.example.AutoOps.neo4j;

import java.util.Map;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.neo4j.driver.Driver;
import org.neo4j.driver.Session;
import org.springframework.stereotype.Component;

// Disabled because this startup runner opens a Neo4j session during Maven tests/builds.
// @Component
// @ConditionalOnProperty(name = "autoops.neo4j.bootstrap.enabled", havingValue = "true", matchIfMissing = true)
public class Neo4jBootstrap implements ApplicationRunner {

    private final EntityRepository entityRepository;
    private final Driver driver;

    public Neo4jBootstrap(EntityRepository entityRepository, Driver driver) {
        this.entityRepository = entityRepository;
        this.driver = driver;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (rootGroupExists()) {
            return;
        }

        EntityNode osCpuWindows = new EntityNode("OSCPU", "Windows CPU metrics", EntityType.OSCPU);
        EntityNode osMemoryWindows = new EntityNode("OSMEMORY", "Windows memory metrics", EntityType.OSMEMORY);
        EntityNode serviceWindows = new EntityNode("SERVICE", "Windows services", EntityType.SERVICE);
        EntityNode diskWindows = new EntityNode("DISK", "Windows disk volumes", EntityType.DISK);

        EntityNode windows = new EntityNode("WINDOWS", "Windows application host", EntityType.WINDOWS);
        windows.addChild(osCpuWindows);
        windows.addChild(osMemoryWindows);
        windows.addChild(serviceWindows);
        windows.addChild(diskWindows);

        EntityNode osCpuLinux = new EntityNode("OSCPU", "Linux CPU metrics", EntityType.OSCPU);
        EntityNode osMemoryLinux = new EntityNode("OSMEMORY", "Linux memory metrics", EntityType.OSMEMORY);
        EntityNode serviceLinux = new EntityNode("SERVICE", "Linux services", EntityType.SERVICE);
        EntityNode mountPointLinux = new EntityNode("MOUNTPOINT", "Linux mount points", EntityType.MOUNTPOINT);

        EntityNode linux = new EntityNode("LINUX", "Linux application host", EntityType.LINUX);
        linux.addChild(osCpuLinux);
        linux.addChild(osMemoryLinux);
        linux.addChild(serviceLinux);
        linux.addChild(mountPointLinux);

        EntityNode oracle = new EntityNode("ORACLE", "Oracle database host", EntityType.ORACLE);
        EntityNode mssql = new EntityNode("MSSQL", "Microsoft SQL Server host", EntityType.MSSQL);
        EntityNode mysql = new EntityNode("MYSQL", "MySQL database host", EntityType.MYSQL);
        EntityNode postgres = new EntityNode("POSTGRES", "PostgreSQL database host", EntityType.POSTGRES);

        EntityNode application = new EntityNode("Application", "Application container", EntityType.APPLICATION);
        application.addChild(windows);
        application.addChild(linux);
        application.addChild(oracle);
        application.addChild(mssql);
        application.addChild(mysql);
        application.addChild(postgres);

        EntityNode rootGroup = new EntityNode("Group", "Root entity group", EntityType.GROUP);
        rootGroup.addChild(application);

        entityRepository.save(rootGroup);
    }

    private boolean rootGroupExists() {
        try (Session session = driver.session()) {
            return session.run("MATCH (e:Entity {name: $name}) RETURN count(e) > 0 AS exists", Map.of("name", "Group"))
                    .single()
                    .get("exists")
                    .asBoolean();
        }
    }
}
