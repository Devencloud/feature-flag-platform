
package com.devencloud.flags;

import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.Optional;
import java.util.concurrent.TimeUnit;
import java.util.function.BooleanSupplier;

import static org.junit.jupiter.api.Assertions.*;

class ConfigIntegrationTest {

    @Test
    void shouldFetchAndPollConfiguration() throws Exception {

        String sdkKey = System.getenv("SDK_KEY");

        assertNotNull(sdkKey, "SDK_KEY environment variable is missing");

        ConfigClient client = new ConfigClient(
                "http://localhost:8080",
                sdkKey);

        // 1. Initial fetch should return the complete configuration.
        ConfigSnapshot initial = client.fetch(null).orElseThrow();

        assertNotNull(initial);
        System.out.println("Initial configuration version: " + initial.version());
        System.out.println("Flags received: " + initial.flags().size());

        // 2. Fetching with the same version should return 304.
        Optional<ConfigSnapshot> unchanged = client.fetch(initial.version());

        assertTrue(
                unchanged.isEmpty(),
                "Expected an empty result for an unchanged configuration (304)");

        System.out.println("304 Not Modified verified.");

        // 3. Start automatic polling.
        ConfigManager manager = new ConfigManager(client);

        try {
            manager.start();

            waitUntil(
                    () -> manager.getSnapshot() != null
                            && manager.getLastSuccessfulSync() != null,
                    10);

            ConfigSnapshot firstSnapshot = manager.getSnapshot();
            Instant firstSync = manager.getLastSuccessfulSync();

            assertNotNull(firstSync);

            System.out.println("Automatic polling started.");
            System.out.println("Current version: " + firstSnapshot.version());

            // Wait for the next scheduled poll.
            waitUntil(
                    () -> manager.getLastSuccessfulSync() != null
                            && manager.getLastSuccessfulSync().isAfter(firstSync),
                    8);

            // 4. The unchanged configuration must remain available.
            assertNotNull(manager.getSnapshot());

            assertEquals(
                    firstSnapshot.version(),
                    manager.getSnapshot().version());

            assertEquals(
                    ConfigManager.SyncStatus.SYNCED,
                    manager.getStatus());

            System.out.println("Automatic polling verified.");
            System.out.println("Configuration remains unchanged and available.");

        } finally {
            manager.close();
        }
    }

    private void waitUntil(BooleanSupplier condition, int timeoutSeconds)
            throws InterruptedException {

        long deadline = System.nanoTime()
                + TimeUnit.SECONDS.toNanos(timeoutSeconds);

        while (System.nanoTime() < deadline) {

            if (condition.getAsBoolean()) {
                return;
            }

            Thread.sleep(100);
        }

        assertTrue(condition.getAsBoolean(), "Timed out waiting for SDK operation");
    }
}
