package com.example.AuraBackend.repository;

import com.example.AuraBackend.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    
    // Find notifications by recipient email
    @Query("SELECT n FROM Notification n WHERE :recipientEmail MEMBER OF n.recipients AND n.isSent = true ORDER BY n.createdAt DESC")
    List<Notification> findByRecipientEmailOrderByCreatedAtDesc(@Param("recipientEmail") String recipientEmail);
    
    // Find unread notifications by recipient email
    @Query("SELECT n FROM Notification n WHERE :recipientEmail MEMBER OF n.recipients AND n.isSent = true AND n.isRead = false ORDER BY n.createdAt DESC")
    List<Notification> findUnreadByRecipientEmailOrderByCreatedAtDesc(@Param("recipientEmail") String recipientEmail);
    
    // Find read notifications by recipient email
    @Query("SELECT n FROM Notification n WHERE :recipientEmail MEMBER OF n.recipients AND n.isSent = true AND n.isRead = true ORDER BY n.createdAt DESC")
    List<Notification> findReadByRecipientEmailOrderByCreatedAtDesc(@Param("recipientEmail") String recipientEmail);
    
    // Find notifications by recipient email and priority
    @Query("SELECT n FROM Notification n WHERE :recipientEmail MEMBER OF n.recipients AND n.isSent = true AND n.priority = :priority ORDER BY n.createdAt DESC")
    List<Notification> findByRecipientEmailAndPriorityOrderByCreatedAtDesc(@Param("recipientEmail") String recipientEmail, @Param("priority") Notification.Priority priority);
    
    // Find notifications by recipient email and category
    @Query("SELECT n FROM Notification n WHERE :recipientEmail MEMBER OF n.recipients AND n.isSent = true AND n.category = :category ORDER BY n.createdAt DESC")
    List<Notification> findByRecipientEmailAndCategoryOrderByCreatedAtDesc(@Param("recipientEmail") String recipientEmail, @Param("category") Notification.Category category);
    
    // Find notifications created by a specific user
    List<Notification> findByCreatedByOrderByCreatedAtDesc(String createdBy);
    
    // Find notifications by recipient type
    List<Notification> findByRecipientTypeOrderByCreatedAtDesc(String recipientType);
    
    // Find scheduled notifications that need to be sent
    @Query("SELECT n FROM Notification n WHERE n.scheduledFor IS NOT NULL AND n.scheduledFor <= :now AND n.isSent = false")
    List<Notification> findScheduledNotificationsToSend(@Param("now") LocalDateTime now);
    
    // Find expired notifications
    @Query("SELECT n FROM Notification n WHERE n.expiryDate IS NOT NULL AND n.expiryDate < :now")
    List<Notification> findExpiredNotifications(@Param("now") LocalDateTime now);
    
    // Count unread notifications for a recipient
    @Query("SELECT COUNT(n) FROM Notification n WHERE :recipientEmail MEMBER OF n.recipients AND n.isSent = true AND n.isRead = false")
    long countUnreadByRecipientEmail(@Param("recipientEmail") String recipientEmail);
    
    // Find notifications by multiple recipient emails
    @Query("SELECT n FROM Notification n WHERE SIZE(n.recipients) > 0 ORDER BY n.createdAt DESC")
    List<Notification> findAllWithRecipientsOrderByCreatedAtDesc();
    
    // Find notifications created in a date range
    @Query("SELECT n FROM Notification n WHERE n.createdAt BETWEEN :startDate AND :endDate ORDER BY n.createdAt DESC")
    List<Notification> findByCreatedAtBetweenOrderByCreatedAtDesc(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
    
    // Find bookmarked notifications for a recipient
    @Query("SELECT n FROM Notification n WHERE :recipientEmail MEMBER OF n.recipients AND n.isSent = true AND n.isBookmarked = true ORDER BY n.createdAt DESC")
    List<Notification> findBookmarkedByRecipientEmailOrderByCreatedAtDesc(@Param("recipientEmail") String recipientEmail);
    
    // Find notifications that were sent (processing completed)
    @Query("SELECT n FROM Notification n WHERE n.isSent = true ORDER BY n.createdAt DESC")
    List<Notification> findSentNotificationsOrderByCreatedAtDesc();

    // Find notifications sent by a specific creator
    @Query("SELECT n FROM Notification n WHERE n.isSent = true AND n.createdBy = :createdBy ORDER BY n.createdAt DESC")
    List<Notification> findSentNotificationsByCreatedByOrderByCreatedAtDesc(@Param("createdBy") String createdBy);

    // Find upcoming scheduled notifications created by a specific creator
    @Query("SELECT n FROM Notification n WHERE n.createdBy = :createdBy AND n.scheduledFor IS NOT NULL AND n.isSent = false AND n.scheduledFor > :now ORDER BY n.scheduledFor ASC")
    List<Notification> findUpcomingScheduledByCreatedByOrderByScheduledForAsc(@Param("createdBy") String createdBy, @Param("now") LocalDateTime now);

    // Find all notifications created by a specific creator
    List<Notification> findByCreatedBy(String createdBy);

    // Find all notifications ordered by creation date
    List<Notification> findAllByOrderByCreatedAtDesc();
}
