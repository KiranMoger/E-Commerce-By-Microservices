package com.sr.app.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.RequiredArgsConstructor;


@Data
@AllArgsConstructor
@RequiredArgsConstructor
public class UserDto {
	
	    private String userId;
	    private String name;
	    private String email;
	    private String mobile;
	    private String role;
	    private Boolean isActive;
	    private String address;
	    private String password;
	    private LocalDateTime createdAt;
	    private LocalDateTime updatedAt;

}
