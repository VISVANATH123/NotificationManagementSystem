package com.example.AuraBackend.dto;

import com.example.AuraBackend.entity.Notification;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

public class NotificationDto {
    private Long id;
    private String title;
    private String message;
    private Notification.Category category;
    private Notification.Priority priority;
    private String summary;
    private Set<Long> recipients;
    private Boolean sendAll;
    private Boolean sendToAdmins;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime scheduledFor;
    private LocalDateTime sentAt;
    private LocalDateTime expiryDate;
    private Boolean isRead;
    private Boolean isBookmarked;
    private Boolean sendSms;
    private Boolean sendEmail;
    private Boolean isSent;

    // Constructors
    public NotificationDto() {}

    public NotificationDto(Long id, String title, String message, Notification.Category category, Notification.Priority priority, String summary, Set<Long> recipients, Boolean sendAll, Boolean sendToAdmins, LocalDateTime createdAt, LocalDateTime updatedAt, LocalDateTime scheduledFor, LocalDateTime sentAt, LocalDateTime expiryDate, Boolean isRead, Boolean isBookmarked, Boolean sendSms, Boolean sendEmail, Boolean isSent) {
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

    public Notification.Category getCategory() { return category; }
    public void setCategory(Notification.Category category) { this.category = category; }

    public Notification.Priority getPriority() { return priority; }
    public void setPriority(Notification.Priority priority) { this.priority = priority; }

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
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateNotificationRequest {
    private String title;
    private String message;
    private Notification.Category category;
    private Notification.Priority priority;
    private String summary;
    private Set<Long> recipients;
    private Boolean sendAll;
    private Boolean sendToAdmins;
    private LocalDateTime scheduledFor;
    private LocalDateTime expiryDate;
    private Boolean sendSms;
    private Boolean sendEmail;

    // Getters and Setters
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public Notification.Category getCategory() { return category; }
    public void setCategory(Notification.Category category) { this.category = category; }

    public Notification.Priority getPriority() { return priority; }
    public void setPriority(Notification.Priority priority) { this.priority = priority; }

    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }

    public Set<Long> getRecipients() { return recipients; }
    public void setRecipients(Set<Long> recipients) { this.recipients = recipients; }

    public Boolean getSendAll() { return sendAll; }
    public void setSendAll(Boolean sendAll) { this.sendAll = sendAll; }

    public Boolean getSendToAdmins() { return sendToAdmins; }
    public void setSendToAdmins(Boolean sendToAdmins) { this.sendToAdmins = sendToAdmins; }

    public LocalDateTime getScheduledFor() { return scheduledFor; }
    public void setScheduledFor(LocalDateTime scheduledFor) { this.scheduledFor = scheduledFor; }

    public LocalDateTime getExpiryDate() { return expiryDate; }
    public void setExpiryDate(LocalDateTime expiryDate) { this.expiryDate = expiryDate; }

    public Boolean getSendSms() { return sendSms; }
    public void setSendSms(Boolean sendSms) { this.sendSms = sendSms; }

    public Boolean getSendEmail() { return sendEmail; }
    public void setSendEmail(Boolean sendEmail) { this.sendEmail = sendEmail; }
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationResponse {
    private Long id;
    private String title;
    private String message;
    private String category;
    private String priority;
    private String summary;
    private List<String> recipients;
    private Boolean sendAll;
    private Boolean sendToAdmins;
    private String createdAt;
    private String updatedAt;
    private String scheduledFor;
    private String sentAt;
    private String expiryDate;
    private Boolean isRead;
    private Boolean isBookmarked;
    private Boolean sendSms;
    private Boolean sendEmail;
    private Boolean isSent;

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }

    public List<String> getRecipients() { return recipients; }
    public void setRecipients(List<String> recipients) { this.recipients = recipients; }

    public Boolean getSendAll() { return sendAll; }
    public void setSendAll(Boolean sendAll) { this.sendAll = sendAll; }

    public Boolean getSendToAdmins() { return sendToAdmins; }
    public void setSendToAdmins(Boolean sendToAdmins) { this.sendToAdmins = sendToAdmins; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }

    public String getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(String updatedAt) { this.updatedAt = updatedAt; }

    public String getScheduledFor() { return scheduledFor; }
    public void setScheduledFor(String scheduledFor) { this.scheduledFor = scheduledFor; }

    public String getSentAt() { return sentAt; }
    public void setSentAt(String sentAt) { this.sentAt = sentAt; }

    public String getExpiryDate() { return expiryDate; }
    public void setExpiryDate(String expiryDate) { this.expiryDate = expiryDate; }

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
}
