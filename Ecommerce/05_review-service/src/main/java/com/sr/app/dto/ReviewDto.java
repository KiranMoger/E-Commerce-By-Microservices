package com.sr.app.dto;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class ReviewDto {

	private String reviewId;
	private UserDto user;
	private OrderDto order;
	private ProductDto product;
	private Double rating;
	private String reviewDescription;
	private LocalDateTime createAt;
	private LocalDateTime updatedAt;
}
