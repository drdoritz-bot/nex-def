package com.nex.nex.config;

import org.springframework.context.ApplicationContextInitializer;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.util.HashMap;
import java.util.Map;

public class RenderDatabaseUrlConverter implements ApplicationContextInitializer<ConfigurableApplicationContext> {

    @Override
    public void initialize(ConfigurableApplicationContext context) {
        ConfigurableEnvironment env = context.getEnvironment();
        String dbUrl = env.getProperty("DATABASE_URL");

        if (dbUrl != null && dbUrl.startsWith("postgres://")) {
            // Convert postgres://user:pass@host:port/db → jdbc:postgresql://host:port/db
            String jdbcUrl = dbUrl
                    .replace("postgres://", "jdbc:postgresql://")
                    .replaceFirst("//([^:]+):([^@]+)@", "//$1:$2@")
                    .replaceFirst("jdbc:postgresql://[^:]+:[^@]+@", "jdbc:postgresql://");

            // Extract user and password
            String withoutScheme = dbUrl.replace("postgres://", "");
            String userInfo = withoutScheme.substring(0, withoutScheme.indexOf('@'));
            String username = userInfo.split(":")[0];
            String password = userInfo.split(":")[1];
            String hostAndDb = withoutScheme.substring(withoutScheme.indexOf('@') + 1);
            String finalUrl = "jdbc:postgresql://" + hostAndDb + "?sslmode=require";

            Map<String, Object> props = new HashMap<>();
            props.put("spring.datasource.url", finalUrl);
            props.put("spring.datasource.username", username);
            props.put("spring.datasource.password", password);
            props.put("spring.datasource.driver-class-name", "org.postgresql.Driver");

            env.getPropertySources().addFirst(new MapPropertySource("renderDbConfig", props));
        }
    }
}
