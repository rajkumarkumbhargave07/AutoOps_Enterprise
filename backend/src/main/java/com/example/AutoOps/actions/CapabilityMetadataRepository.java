package com.example.AutoOps.actions;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CapabilityMetadataRepository extends JpaRepository<CapabilityMetadata, Long> {
}
