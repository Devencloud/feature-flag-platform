package com.dev.management_server.config;

import com.dev.management_server.entity.Flag;
import com.dev.management_server.repository.ConfigVersionRepository;
import com.dev.management_server.repository.FlagRepository;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.List;
import java.util.Set;
import java.util.concurrent.atomic.AtomicReference;

@Component
public class ConfigurationCache {

    private final FlagRepository flagRepository;
    private final ConfigVersionRepository configVersionRepository;
    private final TransactionTemplate transactionTemplate;

    private final AtomicReference<ConfigSnapshot> current = new AtomicReference<>();

    public ConfigurationCache(
            FlagRepository flagRepository,
            ConfigVersionRepository configVersionRepository,
            PlatformTransactionManager transactionManager) {
        this.flagRepository = flagRepository;
        this.configVersionRepository = configVersionRepository;

        this.transactionTemplate = new TransactionTemplate(transactionManager);
        this.transactionTemplate.setPropagationBehavior(
                TransactionDefinition.PROPAGATION_REQUIRES_NEW);
        this.transactionTemplate.setIsolationLevel(
                TransactionDefinition.ISOLATION_REPEATABLE_READ);
        this.transactionTemplate.setReadOnly(true);
    }

    @EventListener(ApplicationReadyEvent.class)
    public void loadAtStartup() {
        refresh();
    }

    public void refresh() {
        ConfigSnapshot loaded = transactionTemplate.execute(status -> loadSnapshot());

        // Never let an older snapshot replace a newer one.
        current.accumulateAndGet(loaded, (existing, candidate) ->
                existing == null || candidate.version() >= existing.version()
                        ? candidate
                        : existing);
    }

    private ConfigSnapshot loadSnapshot() {

        Long version = configVersionRepository.findById(1L)
                .orElseThrow(() -> new IllegalStateException("Configuration version not found"))
                .getVersion();

        List<FeatureFlagConfig> flags = flagRepository.findByArchivedFalse()
                .stream()
                .map(this::toConfig)
                .toList();

        return new ConfigSnapshot(version, flags);
    }

    private FeatureFlagConfig toConfig(Flag flag) {

        Set<String> roles = flag.getAllowedRoles() == null
                ? Set.of()
                : Set.copyOf(flag.getAllowedRoles());

        Set<String> userIds = flag.getAllowedUserIds() == null
                ? Set.of()
                : Set.copyOf(flag.getAllowedUserIds());

        return new FeatureFlagConfig(
                flag.getFlagKey(),
                flag.isEnabled(),
                flag.getRolloutPercent(),
                roles,
                userIds);
    }

    public ConfigSnapshot getCurrent() {
        return current.get();
    }

    public record ConfigSnapshot(
            Long version,
            List<FeatureFlagConfig> flags) {
    }

    public record FeatureFlagConfig(
            String flagKey,
            boolean enabled,
            int rolloutPercent,
            Set<String> allowedRoles,
            Set<String> allowedUserIds) {
    }
}