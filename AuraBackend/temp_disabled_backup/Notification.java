package com.example.AuraBackend.entity;

import jakarta.persistence.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.Set;

@Entity
@Table(name = "notifications")
@EntityListeners(AuditingEntityListener.class)
public class Notification {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "title", nullable = false)
    private String title;
    
    @Column(name = "message", nullable = false, columnDefinition = "TEXT")
    private String message;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "category", nullable = false)
    private Category category;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "priority", nullable = false)
    private Priority priority;
    
    @Column(name = "summary", columnDefinition = "TEXT")
    private String summary;
    
    @ElementCollection
    @CollectionTable(name = "notification_recipients", joinColumns = @JoinColumn(name = "notification_id"))
    @Column(name = "user_id")
    private Set<Long> recipients;
    
    @Column(name = "send_all", nullable = false)
    private Boolean sendAll = false;
    
    @Column(name = "send_to_admins", nullable = false)
    private Boolean sendToAdmins = false;
    
    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @Column(name = "scheduled_for")
    private LocalDateTime scheduledFor;
    
    @Column(name = "sent_at")
    private LocalDateTime sentAt;
    
    @Column(name = "expiry_date")
    private LocalDateTime expiryDate;
    
    @Column(name = "is_read", nullable = false)
    private Boolean isRead = false;
    
    @Column(name = "is_bookmarked", nullable = false)
    private Boolean isBookmarked = false;
    
    @Column(name = "send_sms", nullable = false)
    private Boolean sendSms = false;
    
    @Column(name = "send_email", nullable = false)
    private Boolean sendEmail = false;
    
    @Column(name = "is_sent", nullable = false)
    private Boolean isSent = false;

    // Constructors
    public Notification() {}

    public Notification(Long id, String title, String message, Category category, Priority priority, String summary, Set<Long> recipients, Boolean sendAll, Boolean sendToAdmins, LocalDateTime createdAt, LocalDateTime updatedAt, LocalDateTime scheduledFor, LocalDateTime sentAt, LocalDateTime expiryDate, Boolean isRead, Boolean isBookmarked, Boolean sendSms, Boolean sendEmail, Boolean isSent) {
        this.id = id;
        this.title = title;
        this.message = message;
        this.category = category;
        this.priority = priority;
        this.summary = summary;
        this.recipients = recipients;
        this.sendAll = sendAll;
        this.sendToAdmins = sendToAdmins;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.scheduledFor = scheduledFor;
        this.sentAt = sentAt;
        this.expiryDate = expiryDate;
        this.isRead = isRead;
        this.isBookmarked = isBookmarked;
        this.sendSms = sendSms;
        this.sendEmail = sendEmail;
        this.isSent = isSent;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public Category getCategory() { return category; }
    public void setCategory(Category category) { this.category = category; }

    public Priority getPriority() { return priority; }
    public void setPriority(Priority priority) { this.priority = priority; }

    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }

    public Set<Long> getRecipients() { return recipients; }
    public void setRecipients(Set<Long> recipients) { this.recipients = recipients; }

    public Boolean getSendAll() { return sendAll; }
    public void setSendAll(Boolean sendAll) { this.sendAll = sendAll; }

    public Boolean getSendToAdmins() { return sendToAdmins; }
    public void setSendToAdmins(Boolean sendToAdmins) { this.sendToAdmins = sendToAdmins; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public LocalDateTime getScheduledFor() { return scheduledFor; }
    public void setScheduledFor(LocalDateTime scheduledFor) { this.scheduledFor = scheduledFor; }

    public LocalDateTime getSentAt() { return sentAt; }
    public void setSentAt(LocalDateTime sentAt) { this.sentAt = sentAt; }

    public LocalDateTime getExpiryDate() { return expiryDate; }
    public void setExpiryDate(LocalDateTime expiryDate) { this.expiryDate = expiryDate; }

    public Boolean getIsRead() { return isRead; }
    public void setIsRead(Boolean isRead) { this.isRead = isRead; }

    public Boolean getIsBookmarked() { return isBookmarked; }
    public void setIsBookmarked(Boolean isBookmarked) { this.isBookmarked = isBookmarked; }

    public Boolean getSendSms() { return sendSms; }
    public void setSendSms(Boolean sendSms) { this.sendSms = sendSms; }

    public Boolean getSendEmail() { return sendEmail; }
    public void setSendEmail(Boolean sendEmail) { this.sendEmail = sendEmail; }

    public Boolean getIsSent() { return isSent; }
    public void setIsSent(Boolean isSent) { this.isSent = isSent; }
    
    public enum Category {
        ACADEMICS, CULTURAL, SPORTS, PLACEMENT, TECHNICAL, GENERAL, 
        SYSTEM, MARKETING, SECURITY, ALERT, OTHERS
    }
    
    public enum Priority {
        LOW, MEDIUM, HIGH, URGENT
    }
}
