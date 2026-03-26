package com.sr.app.dto;

import java.time.LocalDateTime;

import com.sr.app.constants.UserRole;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data // Generates getters, setters, toString, equals, and hashCode
@NoArgsConstructor // Generates a no-argument constructor
@AllArgsConstructor // Generates an all-argument constructor
public class UserDto {

    private String userId;
    private String name;
    private String email;
    private String mobile;
    private UserRole role;
    private Boolean isActive;
    private String address;
    private String password;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

}
