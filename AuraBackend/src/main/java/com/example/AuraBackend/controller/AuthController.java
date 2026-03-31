package com.example.AuraBackend.controller;

import com.example.AuraBackend.dto.AuthResponse;
import com.example.AuraBackend.dto.LoginRequest;
import com.example.AuraBackend.dto.RegisterRequest;
import com.example.AuraBackend.dto.UpdateUserRequest;
import com.example.AuraBackend.dto.UserDto;
import com.example.AuraBackend.entity.User;
import com.example.AuraBackend.repository.UserRepository;
import com.example.AuraBackend.security.JwtService;
import com.example.AuraBackend.security.UserDetailsServiceImpl;
import com.example.AuraBackend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private UserDetailsServiceImpl userDetailsService;

    @Autowired
    private UserService userService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest loginRequest) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                    loginRequest.getEmail(),
                    loginRequest.getPassword()
                )
            );

            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
            String jwtToken = jwtService.generateToken(userDetails);
            
            User user = userRepository.findByEmail(loginRequest.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

            AuthResponse response = AuthResponse.builder()
                .token(jwtToken)
                .id(user.getId())
                .email(user.getEmail())
                .name(user.getName())
                .role(user.getRole().name())
                .emailNotifications(user.getEmailNotifications())
                .pushNotifications(user.getPushNotifications())
                .securityAlerts(user.getSecurityAlerts())
                .twoFactorEnabled(user.getTwoFactorEnabled())
                .language(user.getLanguage())
                .build();

            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Invalid credentials");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest registerRequest) {
        try {
            if (userRepository.existsByEmail(registerRequest.getEmail())) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Email is already registered");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
            }

            User user = User.builder()
                .name(registerRequest.getName())
                .email(registerRequest.getEmail())
                .password(passwordEncoder.encode(registerRequest.getPassword()))
                .role(registerRequest.getRole() != null ? registerRequest.getRole() : User.Role.USER)
                .enabled(true)
                .build();

            User savedUser = userRepository.save(user);

            UserDetails userDetails = userDetailsService.loadUserByUsername(savedUser.getEmail());
            String jwtToken = jwtService.generateToken(userDetails);

            AuthResponse response = AuthResponse.builder()
                .token(jwtToken)
                .id(savedUser.getId())
                .email(savedUser.getEmail())
                .name(savedUser.getName())
                .role(savedUser.getRole().name())
                .emailNotifications(savedUser.getEmailNotifications())
                .pushNotifications(savedUser.getPushNotifications())
                .securityAlerts(savedUser.getSecurityAlerts())
                .twoFactorEnabled(savedUser.getTwoFactorEnabled())
                .language(savedUser.getLanguage())
                .build();

            return ResponseEntity.status(HttpStatus.CREATED).body(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Registration failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }

    @GetMapping("/validate")
    public ResponseEntity<?> validateToken(
        Authentication authentication,
        @RequestHeader(value = "Authorization", required = false) String authHeader
    ) {
        try {
            String username = null;

            if (authentication != null && authentication.isAuthenticated() && !(authentication instanceof AnonymousAuthenticationToken)) {
                username = authentication.getName();
            } else if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.substring(7);
                username = jwtService.extractUsername(token);
            }

            if (username == null || username.isBlank()) {
                Map<String, Object> response = new HashMap<>();
                response.put("valid", false);
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            }
            
            User user = userRepository.findEnabledUserByEmail(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

            Map<String, Object> response = new HashMap<>();
            response.put("valid", true);
            response.put("user", Map.of(
                "id", user.getId(),
                "email", user.getEmail(),
                "name", user.getName(),
                "role", user.getRole().name(),
                "emailNotifications", user.getEmailNotifications(),
                "pushNotifications", user.getPushNotifications(),
                "securityAlerts", user.getSecurityAlerts(),
                "twoFactorEnabled", user.getTwoFactorEnabled(),
                "language", user.getLanguage()
            ));

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("valid", false);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }
    }

    @PostMapping("/users/settings")
    public ResponseEntity<?> updateSettings(@RequestBody Map<String, Object> settings, Authentication authentication) {
        try {
            String currentUserEmail = authentication.getName();
            User user = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

            if (settings.containsKey("emailNotifications")) {
                user.setEmailNotifications((Boolean) settings.get("emailNotifications"));
            }
            if (settings.containsKey("pushNotifications")) {
                user.setPushNotifications((Boolean) settings.get("pushNotifications"));
            }
            if (settings.containsKey("securityAlerts")) {
                user.setSecurityAlerts((Boolean) settings.get("securityAlerts"));
            }
            if (settings.containsKey("language")) {
                user.setLanguage((String) settings.get("language"));
            }
            if (settings.containsKey("twoFactorEnabled")) {
                user.setTwoFactorEnabled((Boolean) settings.get("twoFactorEnabled"));
            }

            userRepository.save(user);
            return ResponseEntity.ok(Map.of("message", "Settings updated successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/users/profile")
    public ResponseEntity<?> updateProfile(@Valid @RequestBody Map<String, String> request, Authentication authentication) {
        try {
            String currentUserEmail = authentication.getName();
            User user = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

            if (request.containsKey("name")) {
                user.setName(request.get("name"));
            }
            if (request.containsKey("password") && !request.get("password").isEmpty()) {
                user.setPassword(passwordEncoder.encode(request.get("password")));
            }

            User savedUser = userRepository.save(user);
            
            Map<String, Object> response = new HashMap<>();
            response.put("id", savedUser.getId());
            response.put("name", savedUser.getName());
            response.put("email", savedUser.getEmail());
            response.put("role", savedUser.getRole().name());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Profile update failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        try {
            List<User> users = userRepository.findAll();
            List<UserDto> userDtos = users.stream()
                .map(user -> UserDto.builder()
                    .id(user.getId())
                    .name(user.getName())
                    .email(user.getEmail())
                    .role(user.getRole().name())
                    .enabled(user.getEnabled())
                    .createdAt(user.getCreatedAt())
                    .updatedAt(user.getUpdatedAt())
                    .build())
                .toList();
            
            return ResponseEntity.ok(userDtos);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to fetch users: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        try {
            if (!userRepository.existsById(id)) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "User not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
            }
            
            userRepository.deleteById(id);
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "User deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to delete user: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
}
