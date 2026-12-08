
package com.dev.management_server.service;

import com.dev.management_server.entity.ConfigVersion;
import com.dev.management_server.repository.ConfigVersionRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ConfigVersionService {

    private final ConfigVersionRepository configVersionRepository;

    public ConfigVersionService(ConfigVersionRepository configVersionRepository) {
        this.configVersionRepository = configVersionRepository;
    }

    @Transactional
    public void incrementVersion() {
        ConfigVersion configVersion = configVersionRepository
                .findByIdForUpdate(1L)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Configuration version row not found"
                ));

        configVersion.setVersion(configVersion.getVersion() + 1);

        configVersionRepository.save(configVersion);
    }
}
