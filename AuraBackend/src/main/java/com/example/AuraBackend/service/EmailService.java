package com.example.AuraBackend.service;

import com.example.AuraBackend.entity.Notification;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.util.Set;

/**
 * Service for sending emails
 */
@Service
public class EmailService {
    
    @Autowired
    private JavaMailSender mailSender;
    
    @Value("${app.mail.from:noreply@auranotify.com}")
    private String fromEmail;
    
    @Value("${app.mail.from-name:AuraNotify}")
    private String fromName;
    
    /**
     * Send notification email to recipients
     */
    public void sendNotificationEmail(Notification notification, Set<String> recipients) {
        if (recipients == null || recipients.isEmpty()) {
            System.out.println("⚠️ No recipients provided for email");
            return;
        }
        
        System.out.println("\n📧 === SENDING EMAIL NOTIFICATIONS ===");
        System.out.println("📌 From: " + fromEmail);
        System.out.println("📌 To: " + recipients);
        System.out.println("📌 Subject: " + notification.getTitle());
        System.out.println("📌 Recipients Count: " + recipients.size());
        
        for (String recipient : recipients) {
            try {
                sendEmailToRecipient(notification, recipient);
                System.out.println("✅ Email sent successfully to: " + recipient);
            } catch (Exception e) {
                System.err.println("❌ Failed to send email to " + recipient + ": " + e.getMessage());
                e.printStackTrace();
            }
        }
        
        System.out.println("📧 === END EMAIL NOTIFICATIONS ===\n");
    }
    
    /**
     * Send email to a single recipient with HTML content
     */
    private void sendEmailToRecipient(Notification notification, String recipient) throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        
        // Set email headers
        helper.setFrom(fromEmail);
        helper.setTo(recipient);
        helper.setSubject("📢 " + notification.getTitle());
        
        // Create HTML email body
        String htmlContent = buildEmailContent(notification);
        helper.setText(htmlContent, true); // true indicates HTML content
        
        // Send the email
        mailSender.send(message);
    }
    
    /**
     * Build HTML email content
     */
    private String buildEmailContent(Notification notification) {
        String categoryBadgeColor = getCategoryColor(notification.getCategory());
        String priorityBadgeColor = getPriorityColor(notification.getPriority());
        
        return "<!DOCTYPE html>\n" +
                "<html>\n" +
                "<head>\n" +
                "    <meta charset=\"UTF-8\">\n" +
                "    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n" +
                "    <style>\n" +
                "        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }\n" +
                "        .container { max-width: 600px; margin: 0 auto; padding: 20px; }\n" +
                "        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center; }\n" +
                "        .header h1 { margin: 0; font-size: 24px; }\n" +
                "        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }\n" +
                "        .badge { display: inline-block; padding: 6px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; margin-right: 8px; color: white; }\n" +
                "        .category-badge { background-color: " + categoryBadgeColor + "; }\n" +
                "        .priority-badge { background-color: " + priorityBadgeColor + "; }\n" +
                "        .message { background: white; padding: 20px; border-left: 4px solid #667eea; margin: 20px 0; border-radius: 4px; }\n" +
                "        .summary { background: #e8f4f8; padding: 15px; border-radius: 4px; margin: 15px 0; font-style: italic; color: #555; }\n" +
                "        .meta { color: #777; font-size: 12px; margin: 15px 0; }\n" +
                "        .footer { text-align: center; padding: 20px; color: #999; font-size: 12px; border-top: 1px solid #eee; }\n" +
                "        .button { display: inline-block; padding: 12px 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; border-radius: 4px; margin-top: 15px; }\n" +
                "    </style>\n" +
                "</head>\n" +
                "<body>\n" +
                "    <div class=\"container\">\n" +
                "        <div class=\"header\">\n" +
                "            <h1>📢 " + escapeHtml(notification.getTitle()) + "</h1>\n" +
                "        </div>\n" +
                "        <div class=\"content\">\n" +
                "            <div style=\"margin-bottom: 15px;\">\n" +
                "                <span class=\"badge category-badge\">" + notification.getCategory() + "</span>\n" +
                "                <span class=\"badge priority-badge\">" + notification.getPriority() + "</span>\n" +
                "            </div>\n" +
                "            <div class=\"message\">\n" +
                "                " + escapeHtml(notification.getMessage()).replace("\n", "<br>") + "\n" +
                "            </div>\n" +
                (notification.getSummary() != null && !notification.getSummary().isEmpty() ?
                "            <div class=\"summary\">\n" +
                "                <strong>Summary:</strong> " + escapeHtml(notification.getSummary()) + "\n" +
                "            </div>\n" : "") +
                "            <div class=\"meta\">\n" +
                "                <p>📅 Sent on: " + notification.getCreatedAt() + "</p>\n" +
                "                <p>✉️ From: " + notification.getCreatedBy() + "</p>\n" +
                (notification.getExpiryDate() != null ? "                <p>⏰ Expires on: " + notification.getExpiryDate() + "</p>\n" : "") +
                "            </div>\n" +
                "            <hr style=\"border: none; border-top: 1px solid #eee; margin: 20px 0;\">\n" +
                "            <p style=\"color: #666; font-size: 14px;\">\n" +
                "                Thank you for using <strong>AuraNotify</strong>. This is an automated notification from our system.\n" +
                "            </p>\n" +
                "        </div>\n" +
                "        <div class=\"footer\">\n" +
                "            <p>&copy; 2024 AuraNotify. All rights reserved.</p>\n" +
                "            <p>This is an automated email. Please do not reply to this message.</p>\n" +
                "        </div>\n" +
                "    </div>\n" +
                "</body>\n" +
                "</html>";
    }
    
    /**
     * Get color for category badge
     */
    private String getCategoryColor(Notification.Category category) {
        return switch (category) {
            case ACADEMICS -> "#3b82f6";      // Blue
            case CULTURAL -> "#ec4899";       // Pink
            case SPORTS -> "#10b981";         // Green
            case PLACEMENT -> "#f59e0b";      // Amber
            case TECHNICAL -> "#8b5cf6";      // Purple
            case GENERAL -> "#6366f1";        // Indigo
            case SYSTEM -> "#64748b";         // Slate
            case MARKETING -> "#06b6d4";      // Cyan
            case SECURITY -> "#ef4444";       // Red
            case ALERT -> "#f97316";          // Orange
            case OTHERS -> "#78716c";         // Stone
        };
    }
    
    /**
     * Get color for priority badge
     */
    private String getPriorityColor(Notification.Priority priority) {
        return switch (priority) {
            case LOW -> "#10b981";            // Green
            case MEDIUM -> "#f59e0b";         // Amber
            case HIGH -> "#ef4444";           // Red
            case URGENT -> "#dc2626";         // Dark Red
        };
    }
    
    /**
     * Escape HTML special characters
     */
    private String escapeHtml(String text) {
        if (text == null) return "";
        return text.replace("&", "&amp;")
                   .replace("<", "&lt;")
                   .replace(">", "&gt;")
                   .replace("\"", "&quot;")
                   .replace("'", "&#39;");
    }
    
    /**
     * Send a simple text email
     */
    public void sendSimpleEmail(String to, String subject, String text) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(text);
            mailSender.send(message);
            System.out.println("✅ Simple email sent to: " + to);
        } catch (Exception e) {
            System.err.println("❌ Failed to send simple email to " + to + ": " + e.getMessage());
            e.printStackTrace();
        }
    }
}

