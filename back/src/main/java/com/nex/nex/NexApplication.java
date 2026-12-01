package com.nex.nex;

import com.nex.nex.config.RenderDatabaseUrlConverter;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class NexApplication {
	public static void main(String[] args) {
		SpringApplication app = new SpringApplication(NexApplication.class);
		app.addInitializers(new RenderDatabaseUrlConverter());
		app.run(args);
	}
}
