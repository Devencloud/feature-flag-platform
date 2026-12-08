package com.dev.management_server.repository;

import com.dev.management_server.entity.Flag;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface FlagRepository extends JpaRepository<Flag, Long> {
    boolean existsByFlagKey(String flagKey);

    Optional<Flag> findByFlagKey(String flagKey);

    List<Flag> findByArchivedFalse();

    List<Flag> findByArchivedTrue();

    Optional<Flag> findByFlagKeyAndArchivedFalse(String flagKey);
}