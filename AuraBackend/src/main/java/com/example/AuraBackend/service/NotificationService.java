package com.example.AuraBackend.service;

import com.example.AuraBackend.entity.Notification;
import com.example.AuraBackend.entity.User;
import com.example.AuraBackend.repository.NotificationRepository;
import com.example.AuraBackend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.format.DateTimeParseException;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class NotificationService {

    private static final ZoneId UTC_ZONE = ZoneOffset.UTC;
    
    @Autowired
    private NotificationRepository notificationRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private EmailService emailService;
    
    /**
     * Create and send a notification to specified recipients
     */
    public Notification createNotification(Map<String, Object> request, String currentUserEmail) {
        if (request == null) {
            throw new IllegalArgumentException("Request payload is required");
        }

        // DEBUG: Log incoming request data
        System.out.println("\n=====================================");
        System.out.println("=== BACKEND: CREATE NOTIFICATION ===");
        System.out.println("=====================================");
        System.out.println("Title: " + request.get("title"));
        System.out.println("Recipient Type: " + request.get("recipients"));
        System.out.println("Selected Users: " + request.get("selectedUsers"));
        System.out.println("Current User (Sender): " + currentUserEmail);
        System.out.println("Request Map Keys: " + request.keySet());
        System.out.println("=====================================\n");
        
        // Extract notification data
        String title = request.get("title") instanceof String ? ((String) request.get("title")).trim() : "";
        String message = request.get("message") instanceof String ? ((String) request.get("message")).trim() : "";
        String categoryStr = request.get("category") instanceof String ? ((String) request.get("category")).trim() : "";
        String priorityStr = request.get("priority") instanceof String ? ((String) request.get("priority")).trim() : "";
        String recipientType = request.get("recipients") instanceof String ? ((String) request.get("recipients")).trim() : "all";
        boolean sendEmail = asBoolean(request.get("sendEmail"));
        boolean isScheduled = asBoolean(request.get("isScheduled"));
        boolean hasScheduleValue = false;
        String createdBy = currentUserEmail != null ? currentUserEmail : "system";

        if (title.isBlank()) {
            throw new IllegalArgumentException("Title is required");
        }
        if (message.isBlank()) {
            throw new IllegalArgumentException("Message is required");
        }
        if (categoryStr.isBlank()) {
            throw new IllegalArgumentException("Category is required");
        }
        if (priorityStr.isBlank()) {
            throw new IllegalArgumentException("Priority is required");
        }
        if (recipientType.isBlank()) {
            recipientType = "all";
        }
        if (!Set.of("all", "admins", "custom").contains(recipientType.toLowerCase())) {
            throw new IllegalArgumentException("Recipients must be one of: all, admins, custom");
        }
        
        // Convert enums
        Notification.Category category;
        Notification.Priority priority;
        try {
            category = Notification.Category.valueOf(categoryStr.toUpperCase());
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid category: " + categoryStr);
        }
        try {
            priority = Notification.Priority.valueOf(priorityStr.toUpperCase());
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid priority: " + priorityStr);
        }
        
        // Create notification entity
        Notification notification = new Notification(title, message, category, priority, createdBy);
        notification.setCreatedAt(LocalDateTime.now(UTC_ZONE));
        notification.setRecipientType(recipientType);
        notification.setSendEmail(sendEmail);
        
        // Set optional fields
        if (request.containsKey("summary")) {
            notification.setSummary((String) request.get("summary"));
        }
        if (request.containsKey("scheduledFor")) {
            String scheduledForStr = (String) request.get("scheduledFor");
            if (scheduledForStr != null && !scheduledForStr.isBlank()) {
                // Backward compatible: treat scheduledFor as scheduling intent even if isScheduled is absent.
                isScheduled = true;
                hasScheduleValue = true;
                notification.setScheduledFor(parseClientDateTime(scheduledForStr));
            }
        }
        if (request.containsKey("expiryDate")) {
            String expiryDateStr = (String) request.get("expiryDate");
            if (expiryDateStr != null && !expiryDateStr.isBlank()) {
                notification.setExpiryDate(parseClientDateTime(expiryDateStr));
            }
        }
        
        // Determine recipients and store them
        Set<String> recipients = determineRecipients(recipientType, request, currentUserEmail);
        notification.setRecipients(recipients);
        
        System.out.println("\n>>> SAVING NOTIFICATION WITH RECIPIENTS: " + recipients);
        System.out.println(">>> RECIPIENT COUNT: " + recipients.size() + "\n");
        
        LocalDateTime now = LocalDateTime.now(UTC_ZONE);
        System.out.println(">>> Schedule intent: isScheduled=" + isScheduled + ", scheduledFor=" + notification.getScheduledFor() + ", now=" + now);

        if (isScheduled && !hasScheduleValue && notification.getScheduledFor() == null) {
            throw new IllegalArgumentException("Scheduled notification requires a valid date and time");
        }

        if (isScheduled && notification.getScheduledFor() != null && !notification.getScheduledFor().isAfter(now)) {
            throw new IllegalArgumentException("Scheduled time must be in the future");
        }

        // Save notification to database
        notification = notificationRepository.save(notification);

        // If scheduled for future, keep as pending; otherwise send immediately.
        if (isScheduled && notification.getScheduledFor() != null && notification.getScheduledFor().isAfter(now)) {
            System.out.println(">>> Notification scheduled for future: " + notification.getScheduledFor());
        } else {
            processNotification(notification, recipients);
            notification.setIsSent(true);
            notification.setSentAt(LocalDateTime.now(UTC_ZONE));
            notificationRepository.save(notification);
        }
        
        return notification;
    }

    private LocalDateTime parseClientDateTime(String value) {
        try {
            return OffsetDateTime.parse(value)
                .atZoneSameInstant(UTC_ZONE)
                .toLocalDateTime();
        } catch (DateTimeParseException ignored) {
            try {
                return LocalDateTime.parse(value);
            } catch (DateTimeParseException ex) {
                throw new IllegalArgumentException("Invalid date-time format: " + value);
            }
        }
    }

    private boolean asBoolean(Object value) {
        if (value instanceof Boolean b) {
            return b;
        }
        if (value instanceof String s) {
            return Boolean.parseBoolean(s.trim());
        }
        return false;
    }

    private boolean isSameEmail(String left, String right) {
        if (left == null || right == null) {
            return false;
        }
        return left.trim().equalsIgnoreCase(right.trim());
    }
    
    /**
     * Determine recipients based on selection type
     */
    private Set<String> determineRecipients(String recipientType, Map<String, Object> request, String currentUserEmail) {
        Set<String> recipients = new HashSet<>();
        
        System.out.println("\n--- DETERMINE RECIPIENTS ---");
        System.out.println("Recipient Type: " + recipientType);
        System.out.println("Current User (Sender): " + currentUserEmail);
        System.out.println("Request has selectedUsers: " + request.containsKey("selectedUsers"));
        System.out.println("selectedUsers value: " + request.get("selectedUsers"));
        
        switch (recipientType.toLowerCase()) {
            case "all":
                System.out.println("✓ CASE: ALL USERS");
                List<User> allUsers = userRepository.findByEnabledTrue();
                System.out.println("  Total users in DB: " + allUsers.size());
                recipients.addAll(allUsers.stream()
                    .filter(user -> !isSameEmail(user.getEmail(), currentUserEmail))
                    .map(User::getEmail)
                    .collect(Collectors.toSet()));
                System.out.println("  Recipients (excluding sender): " + recipients);
                break;
                
            case "admins":
                System.out.println("✓ CASE: ADMINS ONLY");
                List<User> adminUsers = userRepository.findByRole(User.Role.ADMIN);
                System.out.println("  Total admins in DB: " + adminUsers.size());
                recipients.addAll(adminUsers.stream()
                    .filter(user -> !isSameEmail(user.getEmail(), currentUserEmail))
                    .map(User::getEmail)
                    .collect(Collectors.toSet()));
                System.out.println("  Recipients (excluding sender): " + recipients);
                break;
                
            case "custom":
                System.out.println("✓ CASE: CUSTOM USERS");
                Object selectedUsersObj = request.get("selectedUsers");
                System.out.println("  selectedUsersObj = " + selectedUsersObj);
                System.out.println("  selectedUsersObj class = " + (selectedUsersObj != null ? selectedUsersObj.getClass().getName() : "NULL"));
                
                if (selectedUsersObj != null && selectedUsersObj instanceof java.util.Collection) {
                    System.out.println("  ✓ selectedUsersObj is a Collection");
                    java.util.Collection<?> collection = (java.util.Collection<?>) selectedUsersObj;
                    System.out.println("  Collection size: " + collection.size());
                    
                    List<Long> selectedUserIds = new ArrayList<>();
                    
                    for (Object item : collection) {
                        System.out.println("    Processing item: " + item + " (type: " + (item != null ? item.getClass().getName() : "NULL") + ")");
                        
                        if (item instanceof Number) {
                            long id = ((Number) item).longValue();
                            selectedUserIds.add(id);
                            System.out.println("      ✓ Added as Number: " + id);
                        } else if (item instanceof String) {
                            try {
                                long id = Long.parseLong((String) item);
                                selectedUserIds.add(id);
                                System.out.println("      ✓ Added as String->Long: " + id);
                            } catch (NumberFormatException e) {
                                System.err.println("      ✗ Failed to parse: " + item);
                            }
                        } else if (item instanceof Integer) {
                            long id = ((Integer) item).longValue();
                            selectedUserIds.add(id);
                            System.out.println("      ✓ Added as Integer: " + id);
                        } else {
                            System.out.println("      ✗ Unknown type, skipping: " + item);
                        }
                    }
                    
                    System.out.println("  ✓ Final selectedUserIds list: " + selectedUserIds);
                    System.out.println("  ✓ Count: " + selectedUserIds.size());
                    
                    if (!selectedUserIds.isEmpty()) {
                        List<User> selectedUsers = userRepository.findAllById(selectedUserIds);
                        System.out.println("  ✓ Found " + selectedUsers.size() + " users in DB");
                        for (User u : selectedUsers) {
                            System.out.println("    - " + u.getEmail() + " (ID: " + u.getId() + ")");
                        }
                        
                        recipients.addAll(selectedUsers.stream()
                            .filter(user -> {
                                boolean isNotSender = !isSameEmail(user.getEmail(), currentUserEmail);
                                System.out.println("    Filtering " + user.getEmail() + " - is not sender: " + isNotSender);
                                return isNotSender;
                            })
                            .map(User::getEmail)
                            .collect(Collectors.toSet()));
                            
                        System.out.println("  ✓ Final recipients: " + recipients);
                    } else {
                        System.out.println("  ✗ selectedUserIds list is EMPTY!");
                    }
                } else {
                    System.out.println("  ✗ selectedUsersObj is NULL or not a Collection!");
                    System.out.println("  Request keys: " + request.keySet());
                    System.out.println("  Dumping all request values:");
                    for (Map.Entry<String, Object> entry : request.entrySet()) {
                        System.out.println("    " + entry.getKey() + " = " + entry.getValue() + " (" + (entry.getValue() != null ? entry.getValue().getClass().getName() : "NULL") + ")");
                    }
                }
                System.out.println("  Final Custom Recipients: " + recipients);
                break;
            
            default:
                System.out.println("✗ DEFAULT CASE: Invalid Type: " + recipientType);
                break;
        }

        // Keep self-tests functional: if sender exclusion leaves no recipients, send to sender.
        if (recipients.isEmpty() && currentUserEmail != null && !currentUserEmail.isBlank()) {
            recipients.add(currentUserEmail.trim());
            System.out.println("[RECIPIENT-FALLBACK] No recipients after filtering; including sender: " + currentUserEmail);
        }
        
        System.out.println("--- FINAL RECIPIENTS: " + recipients + " (count: " + recipients.size() + ") ---\n");
        return recipients;
    }
    
    /**
     * Process and send notification to recipients
     */
    public void processNotification(Notification notification, Set<String> recipients) {
        System.out.println("\n=== NOTIFICATION PROCESSING ===");
        System.out.println("ID: " + notification.getId());
        System.out.println("Title: " + notification.getTitle());
        System.out.println("Message: " + notification.getMessage());
        System.out.println("Category: " + notification.getCategory());
        System.out.println("Priority: " + notification.getPriority());
        System.out.println("Recipient Type: " + notification.getRecipientType());
        System.out.println("Send Email: " + notification.getSendEmail());
        System.out.println("Total Recipients: " + recipients.size());
        System.out.println("Recipients: " + String.join(", ", recipients));
        
        // Send notifications to each recipient
        for (String recipient : recipients) {
            System.out.println("✅ Notification sent to: " + recipient);
        }
        
        // Send emails if enabled
        if (notification.getSendEmail() != null && notification.getSendEmail()) {
            System.out.println("\n📧 === PROCESSING EMAIL SENDING ===");
            System.out.println("Recipients for email: " + recipients.size());
            emailService.sendNotificationEmail(notification, recipients);
            System.out.println("📧 === EMAIL PROCESSING COMPLETE ===\n");
        }
        
        System.out.println("==============================\n");
    }
    
    /**
     * Get all notifications for a specific user
     */
    public List<Notification> getUserNotifications(String userEmail) {
        return notificationRepository.findByRecipientEmailOrderByCreatedAtDesc(userEmail);
    }
    
    /**
     * Get unread notifications for a specific user
     */
    public List<Notification> getUnreadNotifications(String userEmail) {
        return notificationRepository.findUnreadByRecipientEmailOrderByCreatedAtDesc(userEmail);
    }
    
    /**
     * Get read notifications for a specific user
     */
    public List<Notification> getReadNotifications(String userEmail) {
        return notificationRepository.findReadByRecipientEmailOrderByCreatedAtDesc(userEmail);
    }
    
    /**
     * Mark notification as read
     */
    public Notification markAsRead(Long notificationId, String userEmail) {
        Notification notification = notificationRepository.findById(notificationId)
            .orElseThrow(() -> new RuntimeException("Notification not found"));
        
        // Verify user is a recipient
        if (!notification.getRecipients().contains(userEmail)) {
            throw new RuntimeException("User is not a recipient of this notification");
        }
        
        notification.setIsRead(true);
        return notificationRepository.save(notification);
    }
    
    /**
     * Mark notification as unread
     */
    public Notification markAsUnread(Long notificationId, String userEmail) {
        Notification notification = notificationRepository.findById(notificationId)
            .orElseThrow(() -> new RuntimeException("Notification not found"));
        
        // Verify user is a recipient
        if (!notification.getRecipients().contains(userEmail)) {
            throw new RuntimeException("User is not a recipient of this notification");
        }
        
        notification.setIsRead(false);
        return notificationRepository.save(notification);
    }
    
    /**
     * Toggle bookmark status
     */
    public Notification toggleBookmark(Long notificationId, String userEmail) {
        Notification notification = notificationRepository.findById(notificationId)
            .orElseThrow(() -> new RuntimeException("Notification not found"));
        
        // Verify user is a recipient
        if (!notification.getRecipients().contains(userEmail)) {
            throw new RuntimeException("User is not a recipient of this notification");
        }
        
        notification.setIsBookmarked(!notification.getIsBookmarked());
        return notificationRepository.save(notification);
    }
    
    /**
     * Get bookmarked notifications for a user
     */
    public List<Notification> getBookmarkedNotifications(String userEmail) {
        return notificationRepository.findBookmarkedByRecipientEmailOrderByCreatedAtDesc(userEmail);
    }
    
    /**
     * Get global notification statistics for admin dashboard
     */
    public Map<String, Object> getGlobalStats(String adminEmail) {
        List<Notification> allNotifications = notificationRepository.findByCreatedBy(adminEmail);
        long totalSent = allNotifications.size();
        long totalRead = allNotifications.stream().filter(Notification::getIsRead).count();
        long unread = Math.max(totalSent - totalRead, 0);
        long scheduledCount = allNotifications.stream()
            .filter(n -> n.getScheduledFor() != null && !Boolean.TRUE.equals(n.getIsSent()))
            .count();
        long totalUsers = allNotifications.stream()
            .map(Notification::getRecipients)
            .filter(Objects::nonNull)
            .flatMap(Set::stream)
            .distinct()
            .count();

        // Category distribution
        Map<String, Long> categoryCounts = allNotifications.stream()
            .collect(Collectors.groupingBy(
                n -> n.getCategory().name().toLowerCase(),
                Collectors.counting()
            ));

        // Monthly data (last 6 months)
        List<Map<String, Object>> monthlyData = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();
        for (int i = 5; i >= 0; i--) {
            LocalDateTime startOfMonth = now.minusMonths(i).withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
            LocalDateTime endOfMonth = startOfMonth.plusMonths(1).minusNanos(1);
            
            String monthName = startOfMonth.getMonth().name().substring(0, 3);
            long sentInMonth = allNotifications.stream()
                .filter(n -> !n.getCreatedAt().isBefore(startOfMonth) && !n.getCreatedAt().isAfter(endOfMonth))
                .count();
            long readInMonth = allNotifications.stream()
                .filter(n -> !n.getCreatedAt().isBefore(startOfMonth) && !n.getCreatedAt().isAfter(endOfMonth) && n.getIsRead())
                .count();

            Map<String, Object> monthMap = new HashMap<>();
            monthMap.put("name", monthName);
            monthMap.put("sent", sentInMonth);
            monthMap.put("read", readInMonth);
            monthlyData.add(monthMap);
        }

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalSent", totalSent);
        stats.put("totalRead", totalRead);
        stats.put("unread", unread);
        stats.put("scheduled", scheduledCount);
        stats.put("totalUsers", totalUsers);
        stats.put("categoryData", categoryCounts);
        stats.put("monthlyData", monthlyData);
        stats.put("openRate", totalSent > 0 ? (totalRead * 100.0 / totalSent) : 0);

        return stats;
    }

    /**
     * Get notification statistics for a user
     */
    public Map<String, Object> getNotificationStats(String userEmail) {
        List<Notification> userNotifications = notificationRepository.findByRecipientEmailOrderByCreatedAtDesc(userEmail);
        long total = userNotifications.size();
        long unread = notificationRepository.countUnreadByRecipientEmail(userEmail);
        long read = total - unread;

        Map<String, Long> categoryCounts = userNotifications.stream()
            .collect(Collectors.groupingBy(
                n -> n.getCategory().name().toLowerCase(),
                Collectors.counting()
            ));
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("total", total);
        stats.put("unread", unread);
        stats.put("read", read);
        stats.put("unreadPercentage", total > 0 ? (unread * 100.0 / total) : 0);
        stats.put("categoryData", categoryCounts);
        stats.put("monthlyData", buildLast7DaysData(userNotifications));
        
        return stats;
    }

    /**
     * AI-style send-time recommendation based on historical engagement.
     */
    public Map<String, Object> getBestSendTimeRecommendation(Map<String, Object> request, String adminEmail) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime minimumScheduleTime = now.plusMinutes(15);
        String requestedCategory = request.get("category") == null ? "" : request.get("category").toString().trim();
        String requestedPriority = request.get("priority") == null ? "" : request.get("priority").toString().trim();
        String requestedRecipients = request.get("recipients") == null ? "all" : request.get("recipients").toString().trim();

        List<Notification> sentNotifications = notificationRepository.findSentNotificationsByCreatedByOrderByCreatedAtDesc(adminEmail);
        List<Notification> recentSent = sentNotifications.stream()
            .filter(n -> n.getCreatedAt() != null)
            .filter(n -> n.getCreatedAt().isAfter(now.minusDays(90)))
            .collect(Collectors.toList());

        List<Notification> scopedData = new ArrayList<>(recentSent);
        if (!requestedCategory.isBlank()) {
            String normalizedCategory = requestedCategory.toUpperCase();
            scopedData = recentSent.stream()
                .filter(n -> n.getCategory() != null && n.getCategory().name().equalsIgnoreCase(normalizedCategory))
                .collect(Collectors.toList());
        }

        if (scopedData.isEmpty()) {
            scopedData = recentSent;
        }

        int[] sentByHour = new int[24];
        int[] readByHour = new int[24];

        for (Notification notification : scopedData) {
            int hour = notification.getCreatedAt().getHour();
            sentByHour[hour] += 1;
            if (Boolean.TRUE.equals(notification.getIsRead())) {
                readByHour[hour] += 1;
            }
        }

        int maxVolume = Arrays.stream(sentByHour).max().orElse(0);
        int bestHour = now.plusHours(1).getHour();
        double bestScore = -1;

        for (int hour = 0; hour < 24; hour++) {
            if (sentByHour[hour] == 0) {
                continue;
            }

            double readRate = (double) readByHour[hour] / sentByHour[hour];
            double volumeWeight = maxVolume > 0 ? (double) sentByHour[hour] / maxVolume : 0;
            double score = (readRate * 0.75) + (volumeWeight * 0.25);

            if (score > bestScore) {
                bestScore = score;
                bestHour = hour;
            }
        }

        LocalDateTime recommendedAt = nextDateForHour(bestHour, minimumScheduleTime);
        int hourSamples = sentByHour[bestHour];
        int sampleSize = scopedData.size();
        int confidence = Math.min(95, 35 + (hourSamples * 8) + (sampleSize / 3));

        List<String> rationale = new ArrayList<>();
        if (!requestedCategory.isBlank()) {
            rationale.add("Category-aware optimization used for " + requestedCategory + " notifications.");
        } else {
            rationale.add("Using recent sent-notification engagement across all categories.");
        }
        rationale.add("Hour " + String.format("%02d:00", bestHour) + " has the strongest read-rate signal in the last 90 days.");
        rationale.add("Priority considered: " + (requestedPriority.isBlank() ? "medium" : requestedPriority) + ", recipients: " + requestedRecipients + ".");

        Map<String, Object> response = new HashMap<>();
        response.put("recommendedAt", recommendedAt.atZone(ZoneId.systemDefault()).withZoneSameInstant(ZoneOffset.UTC).toOffsetDateTime().toString());
        response.put("confidence", confidence);
        response.put("bestHour", bestHour);
        response.put("sampleSize", sampleSize);
        response.put("rationale", rationale);
        return response;
    }

    private LocalDateTime nextDateForHour(int hour, LocalDateTime minTime) {
        LocalDateTime candidate = minTime.withHour(hour).withMinute(0).withSecond(0).withNano(0);
        if (!candidate.isAfter(minTime)) {
            candidate = candidate.plusDays(1);
        }
        return candidate;
    }

    private List<Map<String, Object>> buildLast7DaysData(List<Notification> notifications) {
        List<Map<String, Object>> dailyData = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();

        for (int i = 6; i >= 0; i--) {
            LocalDateTime dayStart = now.minusDays(i).withHour(0).withMinute(0).withSecond(0).withNano(0);
            LocalDateTime dayEnd = dayStart.plusDays(1).minusNanos(1);

            String dayName = dayStart.getDayOfWeek().name().substring(0, 3);
            long sent = notifications.stream()
                .filter(n -> !n.getCreatedAt().isBefore(dayStart) && !n.getCreatedAt().isAfter(dayEnd))
                .count();
            long read = notifications.stream()
                .filter(n -> !n.getCreatedAt().isBefore(dayStart) && !n.getCreatedAt().isAfter(dayEnd) && n.getIsRead())
                .count();

            Map<String, Object> dayMap = new HashMap<>();
            dayMap.put("name", dayName.charAt(0) + dayName.substring(1).toLowerCase());
            dayMap.put("sent", sent);
            dayMap.put("read", read);
            dailyData.add(dayMap);
        }

        return dailyData;
    }
    
    /**
     * Delete a notification (only if user is recipient or creator)
     */
    public void deleteNotification(Long notificationId, String userEmail) {
        Notification notification = notificationRepository.findById(notificationId)
            .orElseThrow(() -> new RuntimeException("Notification not found"));
        
        // Verify user is a recipient or creator
        if (!notification.getRecipients().contains(userEmail) && !notification.getCreatedBy().equals(userEmail)) {
            throw new RuntimeException("User is not authorized to delete this notification");
        }
        
        notificationRepository.delete(notification);
    }
    
    /**
     * Get all notifications (admin only)
     */
    public List<Notification> getAllNotifications() {
        return notificationRepository.findAllByOrderByCreatedAtDesc();
    }

    /**
     * Get sent notifications (admin only)
     */
    public List<Notification> getSentNotifications(String adminEmail) {
        return notificationRepository.findSentNotificationsByCreatedByOrderByCreatedAtDesc(adminEmail);
    }

    /**
     * Get upcoming scheduled notifications created by an admin.
     */
    public List<Notification> getUpcomingScheduledNotifications(String adminEmail) {
        LocalDateTime now = LocalDateTime.now(UTC_ZONE);
        return notificationRepository.findUpcomingScheduledByCreatedByOrderByScheduledForAsc(adminEmail, now);
    }
    
    /**
     * Get a specific notification by ID
     */
    public Notification getNotificationById(Long id) {
        return notificationRepository.findById(id).orElse(null);
    }

    /**
     * Save/Update a notification
     */
    public Notification save(Notification notification) {
        return notificationRepository.save(notification);
    }

    /**
     * Get all users for selection in frontend
     */
    public List<Map<String, Object>> getAllUsersForSelection() {
        List<User> users = userRepository.findByEnabledTrue();
        return users.stream()
            .map(user -> {
                Map<String, Object> userMap = new HashMap<>();
                userMap.put("id", user.getId());
                userMap.put("name", user.getName());
                userMap.put("email", user.getEmail());
                userMap.put("role", user.getRole());
                userMap.put("enabled", user.getEnabled());
                return userMap;
            })
            .collect(Collectors.toList());
    }
    
    /**
     * Process scheduled notifications
     */
    @Scheduled(fixedDelay = 60000)
    public void processScheduledNotifications() {
        LocalDateTime now = LocalDateTime.now(UTC_ZONE);
        List<Notification> scheduled = notificationRepository.findScheduledNotificationsToSend(now);
        System.out.println("[SCHEDULER] Tick at " + now + " - due notifications: " + scheduled.size());
        
        for (Notification notification : scheduled) {
            System.out.println("[SCHEDULER] Sending notification id=" + notification.getId() + " scheduledFor=" + notification.getScheduledFor());
            processNotification(notification, notification.getRecipients());
            notification.setIsSent(true);
            notification.setSentAt(LocalDateTime.now(UTC_ZONE));
            notificationRepository.save(notification);
        }
    }
    
    /**
     * Clean up expired notifications
     */
    @Scheduled(cron = "0 0 * * * *")
    public void cleanupExpiredNotifications() {
        List<Notification> expired = notificationRepository.findExpiredNotifications(LocalDateTime.now(UTC_ZONE));
        notificationRepository.deleteAll(expired);
    }
}
