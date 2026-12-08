
package com.devencloud.flags;

public class FeatureFlagClient implements AutoCloseable {

    private final ConfigManager configManager;
    private final FlagEvaluator evaluator;

    public FeatureFlagClient(String baseUrl, String sdkKey) {
        ConfigClient configClient = new ConfigClient(baseUrl, sdkKey);

        this.configManager = new ConfigManager(configClient);
        this.evaluator = new FlagEvaluator();

        this.configManager.start();
    }

    public boolean isEnabled(String flagKey, String userId, String role) {

        ConfigSnapshot snapshot = configManager.getSnapshot();

        // Configuration has not been fetched yet.
        if (snapshot == null) {
            return false;
        }

        FeatureFlag flag = snapshot.flags()
                .stream()
                .filter(f -> f.flagKey().equals(flagKey))
                .findFirst()
                .orElse(null);

        return evaluator.evaluate(flag, userId, role).enabled();
    }

    @Override
    public void close() {
        configManager.close();
    }
}
