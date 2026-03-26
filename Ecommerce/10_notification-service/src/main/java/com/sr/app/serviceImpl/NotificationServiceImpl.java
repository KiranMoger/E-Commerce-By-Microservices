package com.sr.app.serviceImpl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import com.sr.app.dto.NotificationDto;
import com.sr.app.entities.Notification;
import com.sr.app.mapper.NotificationMapper;
import com.sr.app.repo.NotificationRepo;
import com.sr.app.request.NotificationRequest;
import com.sr.app.service.INotificationService;
import com.sr.app.utils.IdGenerator;

@Service
public class NotificationServiceImpl implements INotificationService {
	
	@Autowired
	private NotificationRepo notificationRepo;

	@Autowired
	private NotificationMapper mapper;
	
	@Autowired
	private KafkaTemplate<String, Object> kafkaTemplate;
	
	@Override
	public Page<NotificationDto> getNotificationByUserId(String userId,Integer page,Integer limit) {
		
		Pageable pageable = PageRequest.of(page, limit,Sort.by("createdAt").descending());
		
		
		return notificationRepo.findByUserId(userId, pageable).map(n->{
			return mapper.toDto(n);
		});
	}
	
	
	@KafkaListener(topics = "notification-topic",groupId = "notification-consumer-group-1")
	@Override
	public void createNotification(NotificationRequest request) {
		
		System.out.println("Received");
		
		Notification notification = new Notification();
		
		notification.setId(IdGenerator.getRandomId());
		notification.setMessage(request.getMessage());
		notification.setReadStatus(false);
		notification.setTitle(request.getTitle());
		notification.setUserId(request.getUserId());
		notificationRepo.save(notification);
		
	}

}
