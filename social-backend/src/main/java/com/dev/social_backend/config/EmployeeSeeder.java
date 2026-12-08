package com.dev.social_backend.config;

import com.dev.social_backend.entity.User;
import com.dev.social_backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class EmployeeSeeder {

    @Bean
    public CommandLineRunner seedEmployees(
            UserRepository repository,
            PasswordEncoder encoder,
            @Value("${EMPLOYEE_PASSWORD}") String password) {

        return args -> {
            if (repository.existsByRole("EMPLOYEE")) return;

            for (int i = 1; i <= 20; i++) {
                User user = new User();
                user.setName("Employee" + i);
                user.setEmail("employee" + i + "@social.com");
                user.setPassword(encoder.encode(password));
                user.setRole("EMPLOYEE");
                repository.save(user);
            }
        };
    }
}