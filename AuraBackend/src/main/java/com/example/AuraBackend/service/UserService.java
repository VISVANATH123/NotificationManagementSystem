package com.example.AuraBackend.service;

import com.example.AuraBackend.dto.UpdateUserRequest;
import com.example.AuraBackend.entity.User;
import com.example.AuraBackend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class UserService {

    @Autowired
    private UserRepository userRepository;

    /**
     * Update user profile (phone number, preferences, etc.)
     */
    public User updateUserProfile(String email, UpdateUserRequest request) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));

        if (request.getName() != null && !request.getName().isBlank()) {
            user.setName(request.getName());
        }

        if (request.getLanguage() != null) {
            user.setLanguage(request.getLanguage());
        }

        if (request.getEmailNotifications() != null) {
            user.setEmailNotifications(request.getEmailNotifications());
        }

        if (request.getPushNotifications() != null) {
            user.setPushNotifications(request.getPushNotifications());
        }

        if (request.getSecurityAlerts() != null) {
            user.setSecurityAlerts(request.getSecurityAlerts());
        }

        return userRepository.save(user);
    }

    /**
     * Get user profile
     */
    public User getUserProfile(String email) {
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
    }
}

