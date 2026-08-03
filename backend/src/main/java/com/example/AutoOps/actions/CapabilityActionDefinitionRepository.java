package com.example.AutoOps.actions;

import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface CapabilityActionDefinitionRepository extends JpaRepository<CapabilityActionDefinition, Long> {
    List<CapabilityActionDefinition> findByCapabilityMetadataId(Long capabilityMetadataId);

    @EntityGraph(attributePaths = "capabilityMetadata")
    List<CapabilityActionDefinition> findByEntityTypeIgnoreCase(String entityType);

    @EntityGraph(attributePaths = "capabilityMetadata")
    List<CapabilityActionDefinition> findAll();

    @Query("select distinct c.entityType from CapabilityActionDefinition c where c.entityType is not null and trim(c.entityType) <> '' order by c.entityType")
    List<String> findDistinctEntityTypes();
}
