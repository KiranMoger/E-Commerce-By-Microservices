package com.sr.app.service;

import org.springframework.data.domain.Page;

import com.sr.app.dto.NotificationDto;
import com.sr.app.request.NotificationRequest;

public interface INotificationService {
	
	public Page<NotificationDto> getNotificationByUserId(String userId,Integer page,Integer limit);
	
	public void createNotification(NotificationRequest request);

}
