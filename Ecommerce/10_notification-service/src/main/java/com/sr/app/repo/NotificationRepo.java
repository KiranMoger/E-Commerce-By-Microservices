package com.sr.app.repo;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.sr.app.entities.Notification;

public interface NotificationRepo extends JpaRepository<Notification, String> {
	
	
	Page<Notification> findByUserId(String userId,Pageable pageable);
	

}
