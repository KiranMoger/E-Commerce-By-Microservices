package com.sr.app.kafka;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import com.sr.app.request.NotificationRequest;

@Service
public class NotificationService {

	@Autowired
	private KafkaTemplate<String, Object> kafkaTemplate;
	
	
	public void sendNotification(NotificationRequest request)
	{
		kafkaTemplate.send("notification-topic",request);
	}
	
	
}
