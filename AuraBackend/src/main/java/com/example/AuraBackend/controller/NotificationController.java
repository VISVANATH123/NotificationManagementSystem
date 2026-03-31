package com.example.AuraBackend.controller;

import com.example.AuraBackend.entity.Notification;
import com.example.AuraBackend.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class NotificationController {
    
    @Autowired
    private NotificationService notificationService;
    
    /**
     * Create a new notification
     */
    @PostMapping("/create")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public ResponseEntity<?> createNotification(@RequestBody Map<String, Object> request) {
        try {
            // Get current authenticated user's email
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String currentUserEmail = authentication.getName();
            
            Notification notification = notificationService.createNotification(request, currentUserEmail);
            return ResponseEntity.ok(notification);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            String detail = e.getMessage() != null ? e.getMessage() : "Unexpected error";
            return ResponseEntity.badRequest().body(Map.of("message", "Unable to create notification: " + detail));
        }
    }
    
    /**
     * Get all notifications for the authenticated user
     */
    @GetMapping("/user")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public ResponseEntity<List<Notification>> getUserNotifications(
            @RequestParam(value = "status", defaultValue = "all") String status) {

        String userEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        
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
    }
    
    /**
     * Get global notification statistics (admin/overall)
     */
    @GetMapping("/admin/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getGlobalStats() {
        String adminEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        Map<String, Object> stats = notificationService.getGlobalStats(adminEmail);
        return ResponseEntity.ok(stats);
    }
    
    /**
     * Get notification statistics for a user
     */
    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public ResponseEntity<Map<String, Object>> getNotificationStats() {

        String userEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        
        Map<String, Object> stats = notificationService.getNotificationStats(userEmail);
        return ResponseEntity.ok(stats);
    }
    
    /**
     * Mark notification as read
     */
    @PostMapping("/{id}/read")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public ResponseEntity<Notification> markAsRead(@PathVariable Long id) {

        String userEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        
        try {
            Notification notification = notificationService.markAsRead(id, userEmail);
            return ResponseEntity.ok(notification);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * Mark notification as unread
     */
    @PostMapping("/{id}/unread")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public ResponseEntity<Notification> markAsUnread(@PathVariable Long id) {

        String userEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        
        try {
            Notification notification = notificationService.markAsUnread(id, userEmail);
            return ResponseEntity.ok(notification);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PostMapping("/{id}/bookmark")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public ResponseEntity<Notification> toggleBookmark(@PathVariable Long id) {

        String userEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        
        try {
            Notification notification = notificationService.toggleBookmark(id, userEmail);
            return ResponseEntity.ok(notification);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * Delete a notification
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public ResponseEntity<Void> deleteNotification(@PathVariable Long id) {

        String userEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        
        try {
            notificationService.deleteNotification(id, userEmail);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * Get all notifications (admin only)
     */
    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Notification>> getAllNotifications() {
        List<Notification> notifications = notificationService.getAllNotifications();
        return ResponseEntity.ok(notifications);
    }

    /**
     * Get sent notifications (admin only)
     */
    @GetMapping("/admin/sent")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Notification>> getSentNotifications() {
        String adminEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        List<Notification> notifications = notificationService.getSentNotifications(adminEmail);
        return ResponseEntity.ok(notifications);
    }

    /**
     * Get upcoming scheduled notifications for current admin.
     */
    @GetMapping("/admin/scheduled/upcoming")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Notification>> getUpcomingScheduledNotifications() {
        String adminEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        List<Notification> notifications = notificationService.getUpcomingScheduledNotifications(adminEmail);
        return ResponseEntity.ok(notifications);
    }

    /**
     * Get AI recommendation for best send time (admin only)
     */
    @PostMapping("/admin/ai/send-time")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getBestSendTime(@RequestBody Map<String, Object> request) {
        String adminEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        Map<String, Object> recommendation = notificationService.getBestSendTimeRecommendation(request, adminEmail);
        return ResponseEntity.ok(recommendation);
    }
    
    /**
     * Get a specific notification by ID
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public ResponseEntity<Notification> getNotification(@PathVariable Long id) {
        Notification notification = notificationService.getNotificationById(id);
        if (notification == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(notification);
    }
    
    @PostMapping("/{id}/send-now")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Notification> sendNow(@PathVariable Long id) {
        try {
            Notification notification = notificationService.getNotificationById(id);
            if (notification == null) {
                return ResponseEntity.notFound().build();
            }
            
            notification.setScheduledFor(LocalDateTime.now(ZoneOffset.UTC));
            notification.setIsSent(true);
            notification.setSentAt(LocalDateTime.now(ZoneOffset.UTC));
            
            // Re-process the notification to send it immediately to all recipients
            notificationService.processNotification(notification, notification.getRecipients());
            
            return ResponseEntity.ok(notificationService.save(notification));
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}
