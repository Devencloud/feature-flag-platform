
package com.devencloud.flags;

import java.time.Instant;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicReference;

public class ConfigManager implements AutoCloseable {

    private static final long POLL_INTERVAL_SECONDS = 5;
    private static final long MAX_RETRY_SECONDS = 60;

    public enum SyncStatus {
        NOT_STARTED,
        SYNCING,
        SYNCED,
        ERROR
    }

    private final ConfigClient configClient;

    private final AtomicReference<ConfigSnapshot> currentSnapshot =
            new AtomicReference<>();

    private final AtomicBoolean running = new AtomicBoolean(false);

    private final ScheduledExecutorService scheduler =
            Executors.newSingleThreadScheduledExecutor();

    private volatile SyncStatus status = SyncStatus.NOT_STARTED;
    private volatile Instant lastSuccessfulSync;

    private int consecutiveFailures = 0;

    public ConfigManager(ConfigClient configClient) {
        this.configClient = configClient;
    }

    public void start() {
        if (running.compareAndSet(false, true)) {
            scheduler.schedule(this::poll, 0, TimeUnit.SECONDS);
        }
    }

    private void poll() {
        if (!running.get()) {
            return;
        }

        status = SyncStatus.SYNCING;

        try {
            ConfigSnapshot current = currentSnapshot.get();

            Long currentVersion =
                    current == null ? null : current.version();

            configClient.fetch(currentVersion)
                    .ifPresent(currentSnapshot::set);

            lastSuccessfulSync = Instant.now();
            consecutiveFailures = 0;
            status = SyncStatus.SYNCED;

            scheduleNext(POLL_INTERVAL_SECONDS);

        } catch (ConfigFetchException e) {

            consecutiveFailures++;

            status = SyncStatus.ERROR;

            long retryDelay = Math.min(
                    POLL_INTERVAL_SECONDS *
                            (1L << Math.min(consecutiveFailures - 1, 4)),
                    MAX_RETRY_SECONDS
            );

            scheduleNext(retryDelay);
        }
    }

    private void scheduleNext(long delaySeconds) {
        if (running.get()) {
            scheduler.schedule(this::poll, delaySeconds, TimeUnit.SECONDS);
        }
    }

    public ConfigSnapshot getSnapshot() {
        return currentSnapshot.get();
    }

    public SyncStatus getStatus() {
        return status;
    }

    public Instant getLastSuccessfulSync() {
        return lastSuccessfulSync;
    }

    @Override
    public void close() {
        running.set(false);
        scheduler.shutdownNow();
    }
}
