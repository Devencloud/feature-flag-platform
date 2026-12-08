package com.devencloud.flags;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Optional;

public class ConfigClient {

    private static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(3);
    private static final Duration REQUEST_TIMEOUT = Duration.ofSeconds(5);

    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;
    private final URI configUri;
    private final String sdkKey;

    public ConfigClient(String baseUrl, String sdkKey) {
        String trimmed = baseUrl.endsWith("/")
                ? baseUrl.substring(0, baseUrl.length() - 1)
                : baseUrl;

        this.configUri = URI.create(trimmed + "/sdk/config");
        this.sdkKey = sdkKey;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(CONNECT_TIMEOUT)
                .build();
        this.objectMapper = new ObjectMapper()
                .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
    }

    /**
     * Asks the server for configuration newer than currentVersion.
     * Pass null if the SDK has no configuration yet.
     *
     * @return the new snapshot, or empty if the server says nothing changed (304)
     * @throws ConfigFetchException if the server is unreachable or answers with an error
     */
    public Optional<ConfigSnapshot> fetch(Long currentVersion) {

        HttpRequest.Builder request = HttpRequest.newBuilder(configUri)
                .timeout(REQUEST_TIMEOUT)
                .header("X-SDK-Key", sdkKey)
                .GET();

        if (currentVersion != null) {
            request.header("If-None-Match", "\"" + currentVersion + "\"");
        }

        try {
            HttpResponse<String> response =
                    httpClient.send(request.build(), HttpResponse.BodyHandlers.ofString());

            return switch (response.statusCode()) {
                case 200 -> Optional.of(
                        objectMapper.readValue(response.body(), ConfigSnapshot.class));
                case 304 -> Optional.empty();
                case 401 -> throw new ConfigFetchException(
                        "SDK key rejected by server (HTTP 401)");
                default -> throw new ConfigFetchException(
                        "Unexpected response from server: HTTP " + response.statusCode());
            };

        } catch (IOException e) {
            throw new ConfigFetchException(
                    "Could not reach server or read its response", e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ConfigFetchException("Interrupted while fetching configuration", e);
        }
    }
}