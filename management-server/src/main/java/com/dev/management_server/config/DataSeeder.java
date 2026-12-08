package com.dev.management_server.config;

import com.dev.management_server.entity.ConfigVersion;
import com.dev.management_server.entity.User;
import com.dev.management_server.repository.ConfigVersionRepository;
import com.dev.management_server.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataSeeder {

    @Bean
    public CommandLineRunner seedAdmin(
            UserRepository userRepository,
            ConfigVersionRepository configVersionRepository,
            PasswordEncoder passwordEncoder,
            @Value("${ADMIN_PASSWORD}") String adminPassword) {

        return args -> {

            // Seed initial admin account
            if (userRepository.count() == 0) {
                User user = new User();
                user.setEmail("jason@gmail.com");
                user.setPassword(passwordEncoder.encode(adminPassword));

                userRepository.save(user);
            }

            // Initialize global configuration version
            if (!configVersionRepository.existsById(1L)) {
                ConfigVersion configVersion = new ConfigVersion();
                configVersion.setId(1L);
                configVersion.setVersion(1L);

                configVersionRepository.save(configVersion);
            }
        };
    }
}