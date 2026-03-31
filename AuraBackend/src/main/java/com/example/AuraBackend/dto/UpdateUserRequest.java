package com.example.AuraBackend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateUserRequest {
    private String name;
    private String language;
    private Boolean emailNotifications;
    private Boolean pushNotifications;
    private Boolean securityAlerts;
}

