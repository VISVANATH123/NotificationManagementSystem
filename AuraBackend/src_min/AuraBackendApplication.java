package com.example.AuraBackend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class AuraBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(AuraBackendApplication.class, args);
	}

}
