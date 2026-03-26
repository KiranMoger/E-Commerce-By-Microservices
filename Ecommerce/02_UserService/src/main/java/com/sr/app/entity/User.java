package com.sr.app.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Size;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import com.sr.app.constants.UserRole;

import java.time.LocalDateTime;

@Entity
@Table(name = "users", // Explicitly names the table 'users' (better than 'user' which is often a reserved keyword)
        uniqueConstraints = {
                @UniqueConstraint(columnNames = "email") // Ensures email is unique in the database
        })
@Data
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // Let DB generate auto-incrementing ID
    private Long id;
    
    @Column(nullable = false)
    private String userId;

    // @Column is optional if the name matches the column name we want.
    // Including it for clarity.
    @Column(nullable = false) // Makes this a required field in the DB
    private String name;

    @Column(nullable = false, unique = true) // DB will enforce unique and not-null
    private String email;

    private String mobile;

    // Crucial field: Store the encrypted password, not plain text.
    @Column(nullable = false)
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private UserRole role = UserRole.CUSTOMER; // Sensible default
    
    
    @Size(max = 50000)
    private String address;

    // For account status (e.g., pending verification, active, blocked)
    @Column(nullable = false)
    private Boolean isActive = true; // Default to false until email is verified

    // Automatically managed by Hibernate
    @CreationTimestamp
    @Column(updatable = false, name = "created_at") // Once set, it won't be updated
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    

}