package kz.zherles.backend.api;

import java.time.Clock;
import java.time.ZoneOffset;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class ApiConfig implements WebMvcConfigurer {

    @Value("${zherles.cors-origins:https://fon911.github.io,http://localhost:5173}")
    private String[] corsOrigins;

    /** Сайт живёт на другом адресе (GitHub Pages), поэтому браузеру надо разрешить к нам обращаться. */
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**").allowedOrigins(corsOrigins).allowedMethods("GET", "POST");
    }

    /** Часы по Караганде. Через бин — чтобы в тестах можно было подставить своё «сейчас». */
    @Bean
    public Clock clock() {
        return Clock.system(ZoneOffset.ofHours(5));
    }
}
