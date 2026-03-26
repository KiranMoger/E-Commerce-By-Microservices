package com.sr.app.dto;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class NotificationDto {
	
	private String id;

	private UserDto user;

	private String title;

    private String message;
	
	private String orderId;
	
	private boolean readStatus;
	
	private String notificationType ;
	
	private LocalDateTime createdAt;

}
