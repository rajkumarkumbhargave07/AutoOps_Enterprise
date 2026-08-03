package com.example.AutoOps.actions;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.dataformat.yaml.YAMLFactory;

@Service
public class ZipCapabilityParserService {

    private final CapabilityMetadataRepository capabilityMetadataRepository;
    private final CapabilityActionDefinitionRepository capabilityActionDefinitionRepository;
    private final ObjectMapper yamlMapper;

    public ZipCapabilityParserService(CapabilityMetadataRepository capabilityMetadataRepository,
                                     CapabilityActionDefinitionRepository capabilityActionDefinitionRepository) {
        this.capabilityMetadataRepository = capabilityMetadataRepository;
        this.capabilityActionDefinitionRepository = capabilityActionDefinitionRepository;
        this.yamlMapper = new ObjectMapper(new YAMLFactory());
    }

    @Transactional
    public CapabilityMetadata parseAndStore(MultipartFile zipFile) throws IOException {
        if (zipFile == null || zipFile.isEmpty()) {
            throw new IllegalArgumentException("Zip file is required");
        }
        System.out.println("###########################################################Parsing capability zip: " + zipFile.getOriginalFilename());
        CapabilityMetadata metadata = null;
        List<CapabilityActionDefinition> actions = new ArrayList<>();

        try (ZipInputStream zipInputStream = new ZipInputStream(zipFile.getInputStream())) {
            ZipEntry entry;
            while ((entry = zipInputStream.getNextEntry()) != null) {
                if (entry.isDirectory()) {
                    continue;
                }

                String entryName = entry.getName().replace('\\', '/');
                String content = readEntryContent(zipInputStream);

                if ("manifest.yaml".equals(entryName)) {
                    metadata = parseManifest(content);
                    metadata.setSourceFile(zipFile.getOriginalFilename());
                    metadata.setObjectKey(zipFile.getOriginalFilename());
                    metadata.setStatus("UPLOADED");
                } else if (entryName.startsWith("actions/") && entryName.endsWith(".yaml")) {
                    CapabilityActionDefinition definition = parseActionDefinition(content, entryName);
                    actions.add(definition);
                }

                zipInputStream.closeEntry();
            }
        }

        if (metadata == null) {
            throw new IllegalArgumentException("manifest.yaml was not found in the uploaded zip file");
        }

        System.out.println("###########################################################Parsed capability metadata: " + metadata.getName() + " with " + actions.size() + " actions");

        metadata = capabilityMetadataRepository.saveAndFlush(metadata);

        for (CapabilityActionDefinition definition : actions) {
            definition.setCapabilityMetadata(metadata);
        }

        capabilityActionDefinitionRepository.saveAll(actions);
        return metadata;
    }

    private String readEntryContent(InputStream inputStream) throws IOException {
        return new String(inputStream.readAllBytes(), StandardCharsets.UTF_8);
    }

    private CapabilityMetadata parseManifest(String content) throws IOException {
        Map<String, Object> values = yamlMapper.readValue(content, Map.class);
        CapabilityMetadata metadata = new CapabilityMetadata();
        metadata.setName(getString(values, "name"));
        metadata.setVersion(getString(values, "version"));
        metadata.setEntityType(getString(values, "entityType"));
        metadata.setAuthor(getString(values, "author"));
        metadata.setDescription(getString(values, "description"));
        return metadata;
    }

    private CapabilityActionDefinition parseActionDefinition(String content, String entryName) throws IOException {
        Map<String, Object> values;
        try {
            values = yamlMapper.readValue(content, Map.class);
        } catch (Exception ex) {
            values = parseActionDefinitionFallback(content);
        }

        CapabilityActionDefinition definition = new CapabilityActionDefinition();
        definition.setActionId(resolveActionId(values, entryName));
        definition.setDisplayName(getString(values, "displayName"));
        definition.setLanguage(getString(values, "language"));
        definition.setEntityType(getString(values, "entityType"));
        definition.setScript(extractScript(values));
        definition.setInputs(extractInputs(values));
        return definition;
    }

    private String resolveActionId(Map<String, Object> values, String entryName) {
        String actionId = getString(values, "actionId");
        if (actionId == null || actionId.isBlank()) {
            actionId = getString(values, "id");
        }
        if (actionId == null || actionId.isBlank()) {
            String fileName = entryName.substring(entryName.lastIndexOf('/') + 1);
            actionId = fileName.substring(0, fileName.lastIndexOf('.'));
        }
        return actionId;
    }

    private Map<String, Object> parseActionDefinitionFallback(String content) {
        Map<String, Object> values = new LinkedHashMap<>();
        List<String> lines = List.of(content.split("\\R"));
        List<String> inputNames = new ArrayList<>();
        StringBuilder scriptBuilder = new StringBuilder();
        boolean inScriptBlock = false;
        int scriptIndent = 0;

        for (int i = 0; i < lines.size(); i++) {
            String rawLine = lines.get(i);
            String line = rawLine.replace("\r", "");

            if (inScriptBlock) {
                if (line.trim().isEmpty()) {
                    scriptBuilder.append('\n');
                    continue;
                }

                int indent = countLeadingSpaces(line);
                if (indent <= scriptIndent && !line.trim().startsWith("#") && !line.trim().startsWith("EOF") && !line.trim().startsWith("cat ")) {
                    inScriptBlock = false;
                    i--;
                    continue;
                }

                String scriptLine = line.substring(Math.min(indent, scriptIndent + 2));
                if (!scriptBuilder.isEmpty()) {
                    scriptBuilder.append('\n');
                }
                scriptBuilder.append(scriptLine);
                continue;
            }

            String trimmed = line.trim();
            if (trimmed.startsWith("actionId:")) {
                values.put("actionId", trimmed.substring("actionId:".length()).trim());
            } else if (trimmed.startsWith("displayName:")) {
                values.put("displayName", trimmed.substring("displayName:".length()).trim());
            } else if (trimmed.startsWith("language:")) {
                values.put("language", trimmed.substring("language:".length()).trim());
            } else if (trimmed.startsWith("entityType:")) {
                values.put("entityType", trimmed.substring("entityType:".length()).trim());
            } else if (trimmed.startsWith("description:")) {
                values.put("description", trimmed.substring("description:".length()).trim());
            } else if (trimmed.startsWith("script: |")) {
                inScriptBlock = true;
                scriptIndent = countLeadingSpaces(line) + 2;
                int j = i + 1;
                while (j < lines.size()) {
                    String nextLine = lines.get(j);
                    String nextTrimmed = nextLine.trim();
                    if (nextTrimmed.isEmpty()) {
                        scriptBuilder.append('\n');
                        j++;
                        continue;
                    }
                    int nextIndent = countLeadingSpaces(nextLine);
                    if (nextIndent < scriptIndent && !nextTrimmed.startsWith("#") && !nextTrimmed.startsWith("EOF")) {
                        break;
                    }
                    String scriptLine = nextLine.substring(Math.min(nextIndent, scriptIndent));
                    if (scriptBuilder.length() > 0) {
                        scriptBuilder.append('\n');
                    }
                    scriptBuilder.append(scriptLine);
                    j++;
                }
                values.put("script", scriptBuilder.toString());
                i = j - 1;
                inScriptBlock = false;
            } else if (trimmed.startsWith("inputs:")) {
                int j = i + 1;
                while (j < lines.size()) {
                    String nextLine = lines.get(j);
                    String nextTrimmed = nextLine.trim();
                    if (nextTrimmed.isEmpty()) {
                        j++;
                        continue;
                    }
                    int nextIndent = countLeadingSpaces(nextLine);
                    if (nextIndent <= countLeadingSpaces(line) && !nextTrimmed.startsWith("-")) {
                        break;
                    }
                    if (nextTrimmed.startsWith("- name:")) {
                        String inputName = nextTrimmed.substring("- name:".length()).trim();
                        if (!inputName.isEmpty()) {
                            inputNames.add(inputName.replaceAll("['\"]", ""));
                        }
                    } else if (nextTrimmed.startsWith("- ")) {
                        String inputName = nextTrimmed.substring(2).trim();
                        if (!inputName.isEmpty()) {
                            inputNames.add(inputName.replaceAll("['\"]", ""));
                        }
                    }
                    j++;
                }
                values.put("inputs", inputNames);
                i = j - 1;
            }
        }

        return values;
    }

    private int countLeadingSpaces(String line) {
        int count = 0;
        while (count < line.length() && line.charAt(count) == ' ') {
            count++;
        }
        return count;
    }

    private String extractScript(Map<String, Object> values) {
        Object script = values.get("script");
        if (script instanceof String) {
            return ((String) script).replace("\r\n", "\n");
        }
        return null;
    }

    private String extractInputs(Map<String, Object> values) {
        Object inputs = values.get("inputs");
        if (inputs instanceof List<?> inputList) {
            return String.join(",", inputList.stream()
                    .map(this::extractInputName)
                    .filter(Objects::nonNull)
                    .filter(value -> !value.isBlank())
                    .toList());
        }
        return null;
    }

    private String extractInputName(Object value) {
        if (value instanceof Map<?, ?> inputMap) {
            Object name = inputMap.get("name");
            if (name != null) {
                return String.valueOf(name);
            }
            Object id = inputMap.get("id");
            return id != null ? String.valueOf(id) : null;
        }
        return String.valueOf(value);
    }

    private String getString(Map<String, Object> values, String key) {
        Object value = values.get(key);
        return value == null ? null : String.valueOf(value);
    }
}
