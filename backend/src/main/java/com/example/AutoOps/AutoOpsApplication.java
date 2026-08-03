package com.example.AutoOps;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.data.neo4j.repository.config.EnableNeo4jRepositories;

@SpringBootApplication
@EnableJpaRepositories(basePackages = {"com.example.AutoOps.actions", "com.example.AutoOps.user"})
@EnableNeo4jRepositories(basePackages = "com.example.AutoOps.neo4j")
public class AutoOpsApplication {

	public static void main(String[] args) {
		SpringApplication.run(AutoOpsApplication.class, args);
	}

}
