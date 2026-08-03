package com.example.AutoOps.actions;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/capabilities")
public class CapabilityImportController {

    private final CapabilityImportService capabilityImportService;
    private final CapabilityMetadataRepository capabilityMetadataRepository;
    private final CapabilityActionDefinitionRepository capabilityActionDefinitionRepository;

    public CapabilityImportController(CapabilityImportService capabilityImportService,
                                      CapabilityMetadataRepository capabilityMetadataRepository,
                                      CapabilityActionDefinitionRepository capabilityActionDefinitionRepository) {
        this.capabilityImportService = capabilityImportService;
        this.capabilityMetadataRepository = capabilityMetadataRepository;
        this.capabilityActionDefinitionRepository = capabilityActionDefinitionRepository;
    }

    @GetMapping("/entity-types")
    public ResponseEntity<List<String>> listEntityTypes() {
        return ResponseEntity.ok(capabilityActionDefinitionRepository.findDistinctEntityTypes());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCapability(@PathVariable Long id) {
        if (!capabilityMetadataRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        capabilityMetadataRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/actions")
    public ResponseEntity<List<Map<String, Object>>> listActions(@RequestParam(required = false) String entityType) {
        List<CapabilityActionDefinition> definitions = (entityType == null || entityType.isBlank())
                ? capabilityActionDefinitionRepository.findAll()
                : capabilityActionDefinitionRepository.findByEntityTypeIgnoreCase(entityType);

        List<Map<String, Object>> actions = new ArrayList<>();
        for (CapabilityActionDefinition definition : definitions) {
            CapabilityMetadata metadata = definition.getCapabilityMetadata();
            List<String> inputs = parseInputs(definition.getInputs());

            actions.add(Map.<String, Object>of(
                    "id", definition.getActionId(),
                    "name", definition.getDisplayName() != null && !definition.getDisplayName().isBlank()
                            ? definition.getDisplayName()
                            : definition.getActionId(),
                    "description", buildDescription(definition, metadata),
                    "entityType", definition.getEntityType(),
                    "language", definition.getLanguage(),
                    "inputs", inputs,
                    "capabilityName", metadata != null ? metadata.getName() : "Capability"
            ));
        }

        return ResponseEntity.ok(actions);
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> listCapabilities() {
        List<Map<String, Object>> capabilities = capabilityMetadataRepository.findAll().stream()
                .map(metadata -> Map.<String, Object>of(
                        "id", metadata.getId(),
                        "name", metadata.getName(),
                        "version", metadata.getVersion(),
                        "description", metadata.getDescription(),
                        "entityType", metadata.getEntityType(),
                        "author", metadata.getAuthor(),
                        "status", metadata.getStatus(),
                        "sourceFile", metadata.getSourceFile(),
                        "objectKey", metadata.getObjectKey(),
                        "uploadedAt", metadata.getUploadedAt()
                ))
                .toList();

        return ResponseEntity.ok(capabilities);
    }

    private List<String> parseInputs(String inputs) {
        if (inputs == null || inputs.isBlank()) {
            return List.of();
        }

        List<String> parsed = new ArrayList<>();
        for (String item : inputs.split(",")) {
            String trimmed = item.trim();
            if (!trimmed.isEmpty()) {
                parsed.add(trimmed);
            }
        }
        return parsed;
    }

    private String buildDescription(CapabilityActionDefinition definition, CapabilityMetadata metadata) {
        StringBuilder description = new StringBuilder();
        if (definition.getLanguage() != null && !definition.getLanguage().isBlank()) {
            description.append("Language: ").append(definition.getLanguage());
        }
        if (metadata != null && metadata.getDescription() != null && !metadata.getDescription().isBlank()) {
            if (!description.isEmpty()) {
                description.append(". ");
            }
            description.append(metadata.getDescription());
        }
        if (description.length() == 0) {
            return "Capability action from database.";
        }
        return description.toString();
    }

    @PostMapping("/upload")
    public ResponseEntity<?> upload(@RequestParam("file") MultipartFile file) {
        System.out.println("###########################################################Received capability zip upload");
        try {
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(capabilityImportService.importCapabilityZip(file));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to parse capability zip: " + ex.getMessage());
        }
    }
}
