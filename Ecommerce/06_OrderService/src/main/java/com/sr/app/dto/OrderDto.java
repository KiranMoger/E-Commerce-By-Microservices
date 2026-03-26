package com.sr.app.dto;

import java.time.LocalDateTime;
import java.util.List;



import lombok.Data;


@Data
public class OrderDto {

	private String orderId; 
	   
	   private String userId;
	     
	   private Double totalAmount;
	   
	   private String status;
	   
	   private List<OrderitemDto> orderItems;
	   
	   private ShippingDto shippingDetails;
	   
	   private String paymentMethod;  // COD,STRIPE
	    
	   private String devilveryOTP;
	   
	   private LocalDateTime createdAt;
	   
	   private LocalDateTime updatedAt;
}
