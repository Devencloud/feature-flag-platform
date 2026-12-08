
package com.dev.management_server.repository;

import com.dev.management_server.entity.ConfigVersion;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface ConfigVersionRepository extends JpaRepository<ConfigVersion, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT c FROM ConfigVersion c WHERE c.id = :id")
    Optional<ConfigVersion> findByIdForUpdate(@Param("id") Long id);
}
