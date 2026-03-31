package com.example.AuraBackend.controller;

import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/test")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class TestController {
    
    @PostMapping("/notification")
    public Map<String, Object> testNotification(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();
        
        // Simulate notification creation
        response.put("id", System.currentTimeMillis());
        response.put("title", request.get("title"));
        response.put("message", request.get("message"));
        response.put("category", request.get("category"));
        response.put("priority", request.get("priority"));
        response.put("sendSms", request.get("sendSms"));
        response.put("sendEmail", request.get("sendEmail"));
        response.put("isSent", true);
        response.put("createdAt", java.time.LocalDateTime.now().toString());
        
        return response;
    }
    
    @GetMapping("/notifications")
    public Map<String, Object> getTestNotifications() {
        Map<String, Object> response = new HashMap<>();
        
        // Return some test notifications
        response.put("notifications", java.util.List.of(
            Map.of(
                "id", 1,
                "title", "Test Notification 1",
                "message", "This is a test notification",
                "category", "GENERAL",
                "priority", "MEDIUM",
                "isSent", true,
                "createdAt", java.time.LocalDateTime.now().toString()
            ),
            Map.of(
                "id", 2,
                "title", "Test Notification 2",
                "message", "Another test notification",
                "category", "SYSTEM",
                "priority", "HIGH",
                "isSent", true,
                "createdAt", java.time.LocalDateTime.now().toString()
            )
        ));
        
        return response;
    }
}
