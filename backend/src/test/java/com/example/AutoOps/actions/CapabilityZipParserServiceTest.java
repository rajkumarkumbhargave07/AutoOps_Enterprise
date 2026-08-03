package com.example.AutoOps.actions;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

@ExtendWith(MockitoExtension.class)
class CapabilityZipParserServiceTest {

    @Mock
    private CapabilityMetadataRepository capabilityMetadataRepository;

    @Mock
    private CapabilityActionDefinitionRepository capabilityActionDefinitionRepository;

    @InjectMocks
    private ZipCapabilityParserService zipCapabilityParserService;

    @Test
    void shouldParseManifestAndActionDefinitionsFromZip() throws Exception {
        MockMultipartFile zipFile = new MockMultipartFile(
                "file",
                "capability.zip",
                "application/zip",
                createZipContent()
        );

        zipCapabilityParserService.parseAndStore(zipFile);

        verify(capabilityMetadataRepository, times(1)).saveAndFlush(any(CapabilityMetadata.class));
        verify(capabilityActionDefinitionRepository, times(1)).saveAll(any());
    }

    @Test
    void shouldUseActionIdFieldFromYamlActionDefinition() throws Exception {
        MockMultipartFile zipFile = new MockMultipartFile(
                "file",
                "capability.zip",
                "application/zip",
                createZipContentWithActionIdField()
        );

        zipCapabilityParserService.parseAndStore(zipFile);

        verify(capabilityMetadataRepository, times(1)).saveAndFlush(any(CapabilityMetadata.class));
        verify(capabilityActionDefinitionRepository, times(1)).saveAll(any());
    }

    @Test
    void shouldHandleHeredocScriptContentInsideActionYaml() {
        assertDoesNotThrow(() -> {
            MockMultipartFile zipFile = new MockMultipartFile(
                    "file",
                    "capability.zip",
                    "application/zip",
                    createZipContentWithHeredocScript()
            );

            zipCapabilityParserService.parseAndStore(zipFile);
        });

        verify(capabilityMetadataRepository, times(1)).saveAndFlush(any(CapabilityMetadata.class));
        verify(capabilityActionDefinitionRepository, times(1)).saveAll(any());
    }

    private byte[] createZipContent() throws IOException {
        return createZipContentWithField("id");
    }

    private byte[] createZipContentWithActionIdField() throws IOException {
        return createZipContentWithField("actionId");
    }

    private byte[] createZipContentWithHeredocScript() throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (ZipOutputStream zipOut = new ZipOutputStream(baos)) {
            zipOut.putNextEntry(new ZipEntry("manifest.yaml"));
            zipOut.write("""
                    name: Linux Capability
                    version: 1.0.0
                    entityType: LINUX
                    author: Raj
                    description: Linux automation capability
                    """.getBytes(StandardCharsets.UTF_8));
            zipOut.closeEntry();

            zipOut.putNextEntry(new ZipEntry("actions/check-port-connectivity.yaml"));
            zipOut.write("""
                    actionId: linux-check-port-connectivity
                    displayName: Check Port Connectivity
                    language: BASH
                    entityType: LINUX
                    inputs:
                      - name: targets
                        type: STRING
                        required: true
                    script: |
                      #!/usr/bin/env bash
                      cat <<EOF

                    {
                      "timestamp": "${TIMESTAMP}",
                      "overall": "OK"
                    }
                    EOF
                    """.getBytes(StandardCharsets.UTF_8));
            zipOut.closeEntry();
        }

        return baos.toByteArray();
    }

    private byte[] createZipContentWithField(String actionFieldName) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (ZipOutputStream zipOut = new ZipOutputStream(baos)) {
            zipOut.putNextEntry(new ZipEntry("manifest.yaml"));
            zipOut.write("""
                    name: Windows Capability
                    version: 1.0.0
                    entityType: WINDOWS
                    author: Raj
                    description: Windows automation capability
                    """.getBytes(StandardCharsets.UTF_8));
            zipOut.closeEntry();

            zipOut.putNextEntry(new ZipEntry("actions/restart-service.yaml"));
            String yaml = String.format("""
                    %s: restart-service
                    displayName: Restart Service
                    language: POWERSHELL
                    entityType: WINDOWS
                    inputs:
                      - serviceName
                    script: |
                      Restart-Service -Name $serviceName
                    """, actionFieldName);
            zipOut.write(yaml.getBytes(StandardCharsets.UTF_8));
            zipOut.closeEntry();
        }

        return baos.toByteArray();
    }
}
