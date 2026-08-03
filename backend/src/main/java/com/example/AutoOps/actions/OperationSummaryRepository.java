package com.example.AutoOps.actions;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OperationSummaryRepository extends JpaRepository<OperationSummary, Long> {
    List<OperationSummary> findAllByOrderByPerformedAtDesc();
}
