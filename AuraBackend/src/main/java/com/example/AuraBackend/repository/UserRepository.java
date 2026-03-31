package com.example.AuraBackend.repository;

import com.example.AuraBackend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    Optional<User> findByEmail(String email);
    
    @Query("SELECT u FROM User u WHERE u.email = :email AND u.enabled = true")
    Optional<User> findEnabledUserByEmail(@Param("email") String email);
    
    boolean existsByEmail(String email);
    
    @Query("SELECT CASE WHEN COUNT(u) > 0 THEN true ELSE false END FROM User u WHERE u.email = :email AND u.enabled = true")
    boolean existsEnabledUserByEmail(@Param("email") String email);
    
    // Find all enabled users
    @Query("SELECT u FROM User u WHERE u.enabled = true")
    List<User> findByEnabledTrue();
    
    // Find users by role
    List<User> findByRole(User.Role role);
    
    // Find enabled users by role
    @Query("SELECT u FROM User u WHERE u.role = :role AND u.enabled = true")
    List<User> findEnabledUsersByRole(@Param("role") User.Role role);
}
