package com.devencloud.flags;

import java.util.Set;

public record FeatureFlag(
        String flagKey,
        boolean enabled,
        int rolloutPercent,
        Set<String> allowedRoles,
        Set<String> allowedUserIds
) {
    public FeatureFlag {
        allowedRoles = allowedRoles == null ? Set.of() : Set.copyOf(allowedRoles);
        allowedUserIds = allowedUserIds == null ? Set.of() : Set.copyOf(allowedUserIds);
    }
}