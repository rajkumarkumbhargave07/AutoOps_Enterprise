package com.example.AutoOps.actions;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class CapabilityImportService {

    private final ZipCapabilityParserService zipCapabilityParserService;

    public CapabilityImportService(ZipCapabilityParserService zipCapabilityParserService) {
        this.zipCapabilityParserService = zipCapabilityParserService;
    }

    public CapabilityMetadata importCapabilityZip(MultipartFile file) throws Exception {
        System.out.println("###########################################################Importing capability zip");
        return zipCapabilityParserService.parseAndStore(file);
    }
}
