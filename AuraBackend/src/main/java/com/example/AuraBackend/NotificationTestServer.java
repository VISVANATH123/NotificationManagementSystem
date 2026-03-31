package com.example.AuraBackend;

import com.example.AuraBackend.entity.Notification;
import com.example.AuraBackend.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@SpringBootApplication
@EnableScheduling
@RestController
@RequestMapping("/api")
public class NotificationTestServer {
    
    @Autowired
    private NotificationService notificationService;
    
    public static void main(String[] args) {
        SpringApplication.run(NotificationTestServer.class, args);
    }
    
    @PostMapping("/test/notification")
    public ResponseEntity<Notification> createNotification(@RequestBody Map<String, Object> request) {
        try {
            // DEBUG: Print entire request
            System.out.println("\n=== TEST SERVER DEBUG ===");
            System.out.println("Received request: " + request);
            System.out.println("Request keys: " + request.keySet());
            System.out.println("recipients: " + request.get("recipients"));
            System.out.println("selectedUsers: " + request.get("selectedUsers"));
            System.out.println("senderEmail: " + request.get("senderEmail"));
            
            // For test server, we'll use a dummy sender email or extract from request if available
            String currentUserEmail = "test@example.com";
            if (request.containsKey("senderEmail")) {
                currentUserEmail = (String) request.get("senderEmail");
            }
            
            System.out.println("Using sender email: " + currentUserEmail);
            
            Notification notification = notificationService.createNotification(request, currentUserEmail);
            
            System.out.println("Notification created: " + notification.getTitle());
            System.out.println("Notification recipients: " + notification.getRecipients());
            System.out.println("=== END TEST SERVER DEBUG ===\n");
            
            return ResponseEntity.ok(notification);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/test/notifications")
    public ResponseEntity<List<Notification>> getAllNotifications() {
        try {
            List<Notification> notifications = notificationService.getAllNotifications();
            return ResponseEntity.ok(notifications);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/test/notifications/{id}")
    public ResponseEntity<Notification> getNotification(@PathVariable Long id) {
        // TODO: Implement getNotificationById in service
        return ResponseEntity.ok().build();
    }
    
    @DeleteMapping("/test/notifications/{id}")
    public ResponseEntity<Void> deleteNotification(@PathVariable Long id) {
        try {
            // For test server, we'll use a dummy email
            notificationService.deleteNotification(id, "test@example.com");
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "OK", "message", "Notification test server is running with database backend");
    }
    
    // Add endpoint to get users for frontend selection
    @GetMapping("/test/users")
    public ResponseEntity<List<Map<String, Object>>> getUsers() {
        try {
            // Get users from database
            List<Map<String, Object>> users = notificationService.getAllUsersForSelection();
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }
    
    // Add endpoint to get user notifications
    @GetMapping("/test/user/notifications")
    public ResponseEntity<List<Notification>> getUserNotifications(
            @RequestParam(value = "email") String userEmail,
            @RequestParam(value = "status", defaultValue = "all") String status) {
        
        try {
            List<Notification> notifications;
            
            switch (status.toLowerCase()) {
                case "unread":
                    notifications = notificationService.getUnreadNotifications(userEmail);
                    break;
                case "read":
                    notifications = notificationService.getReadNotifications(userEmail);
                    break;
                case "bookmarked":
                    notifications = notificationService.getBookmarkedNotifications(userEmail);
                    break;
                default:
                    notifications = notificationService.getUserNotifications(userEmail);
            }
            
            return ResponseEntity.ok(notifications);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }
    
    // Add endpoint to get notification stats
    @GetMapping("/test/user/stats")
    public ResponseEntity<Map<String, Object>> getNotificationStats(
            @RequestParam(value = "email") String userEmail) {
        
        try {
            Map<String, Object> stats = notificationService.getNotificationStats(userEmail);
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }
    
    // Add endpoint to mark as read
    @PostMapping("/test/notifications/{id}/read")
    public ResponseEntity<Notification> markAsRead(
            @PathVariable Long id,
            @RequestParam(value = "email") String userEmail) {
        
        try {
            Notification notification = notificationService.markAsRead(id, userEmail);
            return ResponseEntity.ok(notification);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }
    
    // Add endpoint to mark as unread
    @PostMapping("/test/notifications/{id}/unread")
    public ResponseEntity<Notification> markAsUnread(
            @PathVariable Long id,
            @RequestParam(value = "email") String userEmail) {
        
        try {
            Notification notification = notificationService.markAsUnread(id, userEmail);
            return ResponseEntity.ok(notification);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }
    
    // Add endpoint to toggle bookmark
    @PostMapping("/test/notifications/{id}/bookmark")
    public ResponseEntity<Notification> toggleBookmark(
            @PathVariable Long id,
            @RequestParam(value = "email") String userEmail) {
        
        try {
            Notification notification = notificationService.toggleBookmark(id, userEmail);
            return ResponseEntity.ok(notification);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }
}
