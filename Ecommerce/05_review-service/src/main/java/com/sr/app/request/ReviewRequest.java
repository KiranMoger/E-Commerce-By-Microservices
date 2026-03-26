package com.sr.app.request;

import lombok.Data;

@Data
public class ReviewRequest {

	private Double rating;
	private String description;
	private Long  orderItemId ;
	private String orderId;
	
}
