
package com.dev.management_server.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "config_version")
@Getter
@Setter
@NoArgsConstructor
public class ConfigVersion {

    @Id
    private Long id;

    @Column(nullable = false)
    private Long version;
}
