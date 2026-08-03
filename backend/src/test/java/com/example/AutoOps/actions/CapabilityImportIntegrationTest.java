package com.example.AutoOps.actions;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class CapabilityImportIntegrationTest {

    @Autowired
    private ZipCapabilityParserService zipCapabilityParserService;

    @Autowired
    private CapabilityMetadataRepository capabilityMetadataRepository;

    @Autowired
    private CapabilityActionDefinitionRepository capabilityActionDefinitionRepository;

    @Test
    void shouldPersistCapabilityMetadataAndActionsToDatabase() throws Exception {
        capabilityActionDefinitionRepository.deleteAll();
        capabilityMetadataRepository.deleteAll();

        MockMultipartFile zipFile = new MockMultipartFile(
                "file",
                "capability.zip",
                "application/zip",
                createZipContent()
        );

        CapabilityMetadata saved = zipCapabilityParserService.parseAndStore(zipFile);

        assertThat(saved.getId()).isNotNull();
        assertThat(saved.getObjectKey()).isEqualTo("capability.zip");
        assertThat(saved.getStatus()).isEqualTo("UPLOADED");
        assertThat(capabilityMetadataRepository.findById(saved.getId())).isPresent();
        assertThat(capabilityActionDefinitionRepository.findByCapabilityMetadataId(saved.getId())).hasSize(1);
    }

    private byte[] createZipContent() throws IOException {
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
            zipOut.write("""
                    id: restart-service
                    displayName: Restart Service
                    language: POWERSHELL
                    entityType: WINDOWS
                    inputs:
                      - serviceName
                    script: |
                      Restart-Service -Name $serviceName
                    """.getBytes(StandardCharsets.UTF_8));
            zipOut.closeEntry();
        }
        return baos.toByteArray();
    }
}
