package com.dev.management_server.repository;

import com.dev.management_server.entity.ConfigVersion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface ConfigVersionRepository extends JpaRepository<ConfigVersion, Long> {

    @Query(value = "SELECT * FROM config_version WHERE id = :id FOR UPDATE", nativeQuery = true)
    Optional<ConfigVersion> findByIdForUpdate(@Param("id") Long id);
}