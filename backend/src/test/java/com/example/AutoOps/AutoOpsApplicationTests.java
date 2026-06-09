package com.example.AutoOps;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = "autoops.neo4j.bootstrap.enabled=false")
class AutoOpsApplicationTests {

	@Test
	void contextLoads() {
	}

}
