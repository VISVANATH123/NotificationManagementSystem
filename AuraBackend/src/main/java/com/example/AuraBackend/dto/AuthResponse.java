package com.example.AuraBackend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    private String token;
    @Builder.Default
    private String type = "Bearer";
    private Long id;
    private String email;
    private String name;
    private String role;
    private Boolean emailNotifications;
    private Boolean pushNotifications;
    private Boolean securityAlerts;
    private Boolean twoFactorEnabled;
    private String language;
}
