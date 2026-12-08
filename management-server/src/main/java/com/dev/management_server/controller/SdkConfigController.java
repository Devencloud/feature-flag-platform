package com.dev.management_server.controller;

import com.dev.management_server.config.ConfigurationCache;
import com.dev.management_server.config.ConfigurationCache.ConfigSnapshot;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/sdk")
public class SdkConfigController {

    private final ConfigurationCache configurationCache;

    public SdkConfigController(ConfigurationCache configurationCache) {
        this.configurationCache = configurationCache;
    }

    @GetMapping("/config")
    public ResponseEntity<ConfigSnapshot> getConfig(
            @RequestHeader(value = HttpHeaders.IF_NONE_MATCH, required = false)
            String ifNoneMatch) {

        ConfigSnapshot snapshot = configurationCache.getCurrent();

        if (snapshot == null) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).build();
        }

        String etag = "\"" + snapshot.version() + "\"";

        if (etag.equals(ifNoneMatch)) {
            return ResponseEntity.status(HttpStatus.NOT_MODIFIED).eTag(etag).build();
        }

        return ResponseEntity.ok().eTag(etag).body(snapshot);
    }
}