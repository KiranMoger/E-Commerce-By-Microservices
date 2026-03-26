package com.sr.app.entities;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.Data;

@Entity
@Data
public class Notification {

	@Id
	private String id;

	private String userId;

	@Column(nullable = false)
	private String title;

	@Column(nullable = false, columnDefinition = "TEXT")
	private String message;

	private boolean readStatus = false;
	
	private LocalDateTime createdAt = LocalDateTime.now();

}
