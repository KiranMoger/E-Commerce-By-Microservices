package com.sr.app.entity;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Entity
@Data
public class Review {

	@Id
	private String reviewId;
	private String userId;
	private String productId;
	private String orderId;
	
	private Double rating;
	@Size(max = 1000000)
	private String reviewDescription;
	
	@CreationTimestamp
	private LocalDateTime createAt;
	
	@UpdateTimestamp
	private LocalDateTime updatedAt;
}
