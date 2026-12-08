package com.dev.management_server.controller;

import com.dev.management_server.dto.CreateFlagRequest;
import com.dev.management_server.dto.UpdateFlagRequest;
import com.dev.management_server.entity.Flag;
import com.dev.management_server.service.FlagService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/admin/flags")
@RequiredArgsConstructor
public class FlagController {
    private final FlagService service;

    @GetMapping
    public List<Flag> list() {
        return service.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Flag create(@Valid @RequestBody CreateFlagRequest request) {
        return service.create(request);
    }

    @PutMapping("/{flagKey}")
    public Flag update(
            @PathVariable String flagKey,
            @Valid @RequestBody UpdateFlagRequest request) {
        return service.update(flagKey, request);
    }

    @GetMapping("/archived")
    public List<Flag> listArchived() {
        return service.listArchived();
    }

    @DeleteMapping("/{flagKey}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void archive(@PathVariable String flagKey) {
        service.archive(flagKey);
    }

    @PostMapping("/{flagKey}/restore")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void restore(@PathVariable String flagKey) {
        service.restore(flagKey);
    }
}