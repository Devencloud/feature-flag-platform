package com.dev.management_server.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.util.Set;

@Getter @Setter
public class CreateFlagRequest {
    @NotBlank @Size(max = 100) @Pattern(regexp = "[a-z0-9_]+")
    private String flagKey;

    @Size(max = 255)
    private String description;

    @NotNull
    private Boolean enabled;

    @NotNull @Min(0) @Max(100)
    private Integer rolloutPercent;

    private Set<String> allowedRoles;
    private Set<String> allowedUserIds;
}