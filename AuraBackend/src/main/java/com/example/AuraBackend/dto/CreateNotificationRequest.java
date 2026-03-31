package com.example.AuraBackend.dto;

import com.example.AuraBackend.entity.Notification;
import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;
import java.util.Set;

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

    public Boolean getSendEmail() { return sendEmail; }
    public void setSendEmail(Boolean sendEmail) { this.sendEmail = sendEmail; }
}
