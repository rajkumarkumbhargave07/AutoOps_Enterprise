package com.example.AutoOps.actions;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ActionExecutionRepository extends JpaRepository<ActionExecution, Long> {
    List<ActionExecution> findAllByOrderBySubmittedAtDesc();
}
