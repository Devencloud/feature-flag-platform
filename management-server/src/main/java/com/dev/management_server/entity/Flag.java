package com.dev.management_server.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.*;
import org.hibernate.type.SqlTypes;
import java.time.Instant;
import java.util.Set;

@Entity
@Table(name = "flags")
@Getter
@Setter
public class Flag {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String flagKey;

    private String description;
    private boolean enabled;
    private int rolloutPercent;

    @JdbcTypeCode(SqlTypes.JSON)
    private Set<String> allowedRoles;

    @JdbcTypeCode(SqlTypes.JSON)
    private Set<String> allowedUserIds;

    @CreationTimestamp
    private Instant createdAt;

    @UpdateTimestamp
    private Instant updatedAt;
    
    @Column(nullable = false)
    private boolean archived = false;
}