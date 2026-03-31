package com.example.AuraBackend.service;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class SimpleNotificationService {
    
    private final Map<Long, Map<String, Object>> notifications = new ConcurrentHashMap<>();
    private long idCounter = 1;
    
    public Map<String, Object> createNotification(Map<String, Object> request) {
        Map<String, Object> notification = new ConcurrentHashMap<>();
        
        notification.put("id", idCounter++);
        notification.put("title", request.get("title"));
        notification.put("message", request.get("message"));
        notification.put("category", request.get("category"));
        notification.put("priority", request.get("priority"));
        notification.put("sendSms", request.getOrDefault("sendSms", false));
        notification.put("sendEmail", request.getOrDefault("sendEmail", false));
        notification.put("isSent", true);
        notification.put("createdAt", LocalDateTime.now().toString());
        
        // Store the notification
        notifications.put((Long) notification.get("id"), notification);
        
        // Process the notification (log it)
        System.out.println("Notification created: " + notification.get("title"));
        System.out.println("Message: " + notification.get("message"));
        System.out.println("Category: " + notification.get("category"));
        System.out.println("Priority: " + notification.get("priority"));
        
        if ((Boolean) notification.get("sendEmail")) {
            System.out.println("Email notification would be sent");
        }
        
        if ((Boolean) notification.get("sendSms")) {
            System.out.println("SMS notification would be sent (but SMS is disabled as requested)");
        }
        
        return notification;
    }
    
    public List<Map<String, Object>> getAllNotifications() {
        return new ArrayList<>(notifications.values());
    }
    
    public Map<String, Object> getNotification(Long id) {
        return notifications.get(id);
    }
    
    public boolean deleteNotification(Long id) {
        return notifications.remove(id) != null;
    }
}
