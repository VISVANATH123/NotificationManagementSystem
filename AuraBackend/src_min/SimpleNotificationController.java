package com.example.AuraBackend.controller;

import com.example.AuraBackend.service.SimpleNotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class SimpleNotificationController {
    
    @Autowired
    private SimpleNotificationService notificationService;
    
    @PostMapping("/create")
    public ResponseEntity<?> createNotification(@RequestBody Map<String, Object> request) {
        try {
            Map<String, Object> notification = notificationService.createNotification(request);
            return ResponseEntity.status(201).body(notification);
        } catch (Exception e) {
            Map<String, String> error = Map.of("error", "Failed to create notification: " + e.getMessage());
            return ResponseEntity.status(500).body(error);
        }
    }
    
    @GetMapping("/all")
    public ResponseEntity<?> getAllNotifications() {
        try {
            List<Map<String, Object>> notifications = notificationService.getAllNotifications();
            return ResponseEntity.ok(notifications);
        } catch (Exception e) {
            Map<String, String> error = Map.of("error", "Failed to fetch notifications: " + e.getMessage());
            return ResponseEntity.status(500).body(error);
        }
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<?> getNotification(@PathVariable Long id) {
        try {
            Map<String, Object> notification = notificationService.getNotification(id);
            if (notification == null) {
                return ResponseEntity.status(404).body(Map.of("error", "Notification not found"));
            }
            return ResponseEntity.ok(notification);
        } catch (Exception e) {
            Map<String, String> error = Map.of("error", "Failed to fetch notification: " + e.getMessage());
            return ResponseEntity.status(500).body(error);
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteNotification(@PathVariable Long id) {
        try {
            boolean deleted = notificationService.deleteNotification(id);
            if (!deleted) {
                return ResponseEntity.status(404).body(Map.of("error", "Notification not found"));
            }
            return ResponseEntity.ok(Map.of("message", "Notification deleted successfully"));
        } catch (Exception e) {
            Map<String, String> error = Map.of("error", "Failed to delete notification: " + e.getMessage());
            return ResponseEntity.status(500).body(error);
        }
    }
}
