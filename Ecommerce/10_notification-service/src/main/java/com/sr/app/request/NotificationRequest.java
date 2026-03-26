package com.sr.app.request;

import lombok.Data;

@Data
public class NotificationRequest {

	
	private String title;
	
	private String message;
	
	private String orderId;
	
	private String userId;
	
}
