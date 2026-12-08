package com.dev.social_backend.controller;

import com.devencloud.flags.FeatureFlagClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/flags")
public class FeatureFlagController {

    private final FeatureFlagClient sdkClient;

    public FeatureFlagController(
            @Value("${flag.sdk.base-url}") String baseUrl,
            @Value("${flag.sdk.key}") String sdkKey) {
        this.sdkClient = new FeatureFlagClient(baseUrl, sdkKey);
    }

    @GetMapping("/evaluate")
    public Map<String, Object> evaluateFlag(
            @RequestParam String flagKey,
            Authentication auth) {

        String userId = auth.getName();
        String role = auth.getAuthorities().iterator().next()
                .getAuthority().replace("ROLE_", "");

        boolean enabled = sdkClient.isEnabled(flagKey, userId, role);
        return Map.of("flagKey", flagKey, "enabled", enabled);
    }
}