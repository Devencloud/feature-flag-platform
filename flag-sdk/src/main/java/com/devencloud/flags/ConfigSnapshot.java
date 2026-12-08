package com.devencloud.flags;

import java.util.List;

public record ConfigSnapshot(long version, List<FeatureFlag> flags) {

    public ConfigSnapshot {
        flags = flags == null ? List.of() : List.copyOf(flags);
    }
}