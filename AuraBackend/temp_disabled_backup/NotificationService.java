package com.example.AuraBackend.service;

import com.example.AuraBackend.dto.CreateNotificationRequest;
import com.example.AuraBackend.dto.NotificationDto;
import com.example.AuraBackend.dto.NotificationResponse;
import com.example.AuraBackend.entity.Notification;
import com.example.AuraBackend.entity.User;
import com.example.AuraBackend.repository.NotificationRepository;
import com.example.AuraBackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class NotificationService {
    
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    
    public NotificationDto createNotification(CreateNotificationRequest request) {
        Notification notification = new Notification();
        notification.setTitle(request.getTitle());
        notification.setMessage(request.getMessage());
        notification.setCategory(request.getCategory());
        notification.setPriority(request.getPriority());
        notification.setSummary(request.getSummary());
        notification.setRecipients(request.getRecipients());
        notification.setSendAll(request.getSendAll() != null ? request.getSendAll() : false);
        notification.setSendToAdmins(request.getSendToAdmins() != null ? request.getSendToAdmins() : false);
        notification.setScheduledFor(request.getScheduledFor());
        notification.setExpiryDate(request.getExpiryDate());
        notification.setSendSms(request.getSendSms() != null ? request.getSendSms() : false);
        notification.setSendEmail(request.getSendEmail() != null ? request.getSendEmail() : false);
        
        // If no schedule provided, send immediately
        if (request.getScheduledFor() == null) {
            notification.setSentAt(LocalDateTime.now());
            notification.setIsSent(true);
        }
        
        Notification savedNotification = notificationRepository.save(notification);
        
        // If sending immediately, process the notification
        if (savedNotification.getIsSent()) {
            processNotification(savedNotification);
        }
        
        return convertToDto(savedNotification);
    }
    
    @Scheduled(fixedRate = 60000) // Run every minute
    public void processScheduledNotifications() {
        List<Notification> scheduledNotifications = 
            notificationRepository.findByIsSentFalseAndScheduledForBefore(LocalDateTime.now());
        
        for (Notification notification : scheduledNotifications) {
            notification.setSentAt(LocalDateTime.now());
            notification.setIsSent(true);
            notificationRepository.save(notification);
            processNotification(notification);
        }
    }
    
    @Scheduled(fixedRate = 300000) // Run every 5 minutes
    public void cleanupExpiredNotifications() {
        List<Notification> expiredNotifications = 
            notificationRepository.findExpiredNotifications(LocalDateTime.now());
        
        for (Notification notification : expiredNotifications) {
            notificationRepository.delete(notification);
        }
    }
    
    private void processNotification(Notification notification) {
        // Here you would:
        // 1. Send real-time notifications to connected users (WebSocket)
        // 2. Send email notifications if enabled
        // 3. Send SMS notifications if enabled (you said not to do SMS)
        // 4. Store notification logs
        
        // For now, we'll just log the notification processing
        System.out.println("Processing notification: " + notification.getTitle());
        
        if (notification.getSendEmail()) {
            // TODO: Implement email sending
            System.out.println("Email notification would be sent");
        }
        
        if (notification.getSendSms()) {
            // TODO: Implement SMS sending (you said not to do this)
            System.out.println("SMS notification would be sent");
        }
        
        // TODO: Implement WebSocket real-time delivery
        System.out.println("Real-time notification would be delivered");
    }
    
    public List<NotificationResponse> getNotificationsForUser(Long userId) {
        List<Notification> notifications = notificationRepository.findNotificationsForUser(userId);
        return notifications.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }
    
    public List<NotificationResponse> getAllSentNotifications() {
        List<Notification> notifications = notificationRepository.findByIsSentTrueOrderByCreatedAtDesc();
        return notifications.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }
    
    public void markNotificationAsRead(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        notification.setIsRead(true);
        notificationRepository.save(notification);
    }
    
    public void deleteNotification(Long notificationId) {
        notificationRepository.deleteById(notificationId);
    }
    
    private NotificationDto convertToDto(Notification notification) {
        NotificationDto dto = new NotificationDto();
        dto.setId(notification.getId());
        dto.setTitle(notification.getTitle());
        dto.setMessage(notification.getMessage());
        dto.setCategory(notification.getCategory());
        dto.setPriority(notification.getPriority());
        dto.setSummary(notification.getSummary());
        dto.setRecipients(notification.getRecipients());
        dto.setSendAll(notification.getSendAll());
        dto.setSendToAdmins(notification.getSendToAdmins());
        dto.setCreatedAt(notification.getCreatedAt());
        dto.setUpdatedAt(notification.getUpdatedAt());
        dto.setScheduledFor(notification.getScheduledFor());
        dto.setSentAt(notification.getSentAt());
        dto.setExpiryDate(notification.getExpiryDate());
        dto.setIsRead(notification.getIsRead());
        dto.setIsBookmarked(notification.getIsBookmarked());
        dto.setSendSms(notification.getSendSms());
        dto.setSendEmail(notification.getSendEmail());
        dto.setIsSent(notification.getIsSent());
        return dto;
    }
    
    private NotificationResponse convertToResponse(Notification notification) {
        NotificationResponse response = new NotificationResponse();
        response.setId(notification.getId());
        response.setTitle(notification.getTitle());
        response.setMessage(notification.getMessage());
        response.setCategory(notification.getCategory().name());
        response.setPriority(notification.getPriority().name());
        response.setSummary(notification.getSummary());
        response.setRecipients(notification.getRecipients() != null ? 
            notification.getRecipients().stream().map(String::valueOf).collect(Collectors.toList()) : null);
        response.setSendAll(notification.getSendAll());
        response.setSendToAdmins(notification.getSendToAdmins());
        response.setCreatedAt(notification.getCreatedAt() != null ? notification.getCreatedAt().toString() : null);
        response.setUpdatedAt(notification.getUpdatedAt() != null ? notification.getUpdatedAt().toString() : null);
        response.setScheduledFor(notification.getScheduledFor() != null ? notification.getScheduledFor().toString() : null);
        response.setSentAt(notification.getSentAt() != null ? notification.getSentAt().toString() : null);
        response.setExpiryDate(notification.getExpiryDate() != null ? notification.getExpiryDate().toString() : null);
        response.setIsRead(notification.getIsRead());
        response.setIsBookmarked(notification.getIsBookmarked());
        response.setSendSms(notification.getSendSms());
        response.setSendEmail(notification.getSendEmail());
        response.setIsSent(notification.getIsSent());
        return response;
    }
}
