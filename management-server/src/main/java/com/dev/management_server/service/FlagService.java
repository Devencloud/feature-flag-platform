
package com.dev.management_server.service;

import com.dev.management_server.config.ConfigurationCache;
import com.dev.management_server.dto.CreateFlagRequest;
import com.dev.management_server.dto.UpdateFlagRequest;
import com.dev.management_server.entity.Flag;
import com.dev.management_server.repository.FlagRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;

@Service
public class FlagService {

    private final FlagRepository flagRepository;
    private final ConfigVersionService configVersionService;
    private final ConfigurationCache configurationCache;

    public FlagService(
            FlagRepository flagRepository,
            ConfigVersionService configVersionService,
            ConfigurationCache configurationCache) {
        this.flagRepository = flagRepository;
        this.configVersionService = configVersionService;
        this.configurationCache = configurationCache;
    }

    public List<Flag> list() {
        return flagRepository.findByArchivedFalse();
    }

    public List<Flag> listArchived() {
        return flagRepository.findByArchivedTrue();
    }

    @Transactional
    public Flag create(CreateFlagRequest request) {

        if (flagRepository.existsByFlagKey(request.getFlagKey())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Flag key already exists");
        }

        Flag flag = new Flag();
        flag.setFlagKey(request.getFlagKey());
        flag.setDescription(request.getDescription());
        flag.setEnabled(request.getEnabled());
        flag.setRolloutPercent(request.getRolloutPercent());
        flag.setAllowedRoles(emptyIfNull(request.getAllowedRoles()));
        flag.setAllowedUserIds(emptyIfNull(request.getAllowedUserIds()));

        Flag savedFlag = flagRepository.save(flag);

        configVersionService.incrementVersion();
        refreshCacheAfterCommit();

        return savedFlag;
    }

    @Transactional
    public Flag update(String flagKey, UpdateFlagRequest request) {

        Flag flag = flagRepository.findByFlagKeyAndArchivedFalse(flagKey)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Flag not found: " + flagKey));

        flag.setDescription(request.getDescription());
        flag.setEnabled(request.getEnabled());
        flag.setRolloutPercent(request.getRolloutPercent());
        flag.setAllowedRoles(emptyIfNull(request.getAllowedRoles()));
        flag.setAllowedUserIds(emptyIfNull(request.getAllowedUserIds()));

        Flag updatedFlag = flagRepository.save(flag);

        configVersionService.incrementVersion();
        refreshCacheAfterCommit();

        return updatedFlag;
    }

    @Transactional
    public void archive(String flagKey) {

        Flag flag = flagRepository.findByFlagKeyAndArchivedFalse(flagKey)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Flag not found: " + flagKey));

        flag.setEnabled(false);
        flag.setArchived(true);

        flagRepository.save(flag);

        configVersionService.incrementVersion();
        refreshCacheAfterCommit();
    }

    @Transactional
    public void restore(String flagKey) {

        Flag flag = flagRepository.findByFlagKey(flagKey)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Flag not found: " + flagKey));

        if (!flag.isArchived()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Flag is not archived");
        }

        flag.setArchived(false);
        flag.setEnabled(false);

        flagRepository.save(flag);

        configVersionService.incrementVersion();
        refreshCacheAfterCommit();
    }

    private Set<String> emptyIfNull(Set<String> values) {
        return values == null ? Set.of() : Set.copyOf(values);
    }

    private void refreshCacheAfterCommit() {

        TransactionSynchronizationManager.registerSynchronization(
                new TransactionSynchronization() {
                    @Override
                    public void afterCommit() {
                        configurationCache.refresh();
                    }
                }
        );
    }
}
