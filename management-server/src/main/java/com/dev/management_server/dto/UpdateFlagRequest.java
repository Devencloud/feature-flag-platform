package com.dev.management_server.dto;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;
import java.util.Set;

@Getter
@Setter
public class UpdateFlagRequest {

    @Size(max = 255)
    private String description;

    @NotNull
    private Boolean enabled;

    @NotNull
    @Min(0)
    @Max(100)
    private Integer rolloutPercent;

    private Set<String> allowedRoles;

    private Set<String> allowedUserIds;
}