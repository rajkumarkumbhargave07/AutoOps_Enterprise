package com.example.AutoOps.actions;

import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/action-history")
public class ActionHistoryController {

    private final ActionExecutionRepository actionExecutionRepository;
    private final OperationSummaryRepository operationSummaryRepository;

    public ActionHistoryController(ActionExecutionRepository actionExecutionRepository,
                                   OperationSummaryRepository operationSummaryRepository) {
        this.actionExecutionRepository = actionExecutionRepository;
        this.operationSummaryRepository = operationSummaryRepository;
    }

    @GetMapping("/executions")
    public List<ActionExecution> getExecutions() {
        return actionExecutionRepository.findAllByOrderBySubmittedAtDesc();
    }

    @GetMapping("/summary")
    public List<OperationSummary> getSummary() {
        return operationSummaryRepository.findAllByOrderByPerformedAtDesc();
    }

    @PostMapping("/executions")
    public ResponseEntity<ActionExecution> createExecution(@RequestBody ActionExecution execution) {
        return ResponseEntity.ok(actionExecutionRepository.save(execution));
    }

    @PostMapping("/summary")
    public ResponseEntity<OperationSummary> createSummary(@RequestBody OperationSummary summary) {
        return ResponseEntity.ok(operationSummaryRepository.save(summary));
    }
}
