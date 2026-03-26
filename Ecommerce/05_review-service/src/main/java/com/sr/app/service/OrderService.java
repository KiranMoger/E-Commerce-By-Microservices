package com.sr.app.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.sr.app.dto.OrderDto;
import com.sr.app.dto.OrderItemDto;
import com.sr.app.exception.ReviewException;
import com.sr.app.feign.OrderClient;
import com.sr.app.response.ApiResponse;

import feign.FeignException;

@Service
public class OrderService {

	@Autowired
	private OrderClient orderClient;
	
	
	public OrderDto findById(String id)
	{
		ApiResponse<OrderDto> response = null;
		
		try {
			response = orderClient.findOrder(id);
		} catch (FeignException e) {
			return null;
		}
		return response.getData();
	} 
	
	public void reviewOrderItem(Long id)
	{
		
		try {
			orderClient.reviewOrderItem(id);
		} catch (FeignException.NotFound e) {
			
			throw new ReviewException("Order Item Not Found", HttpStatus.NOT_FOUND);
		}
	}
	
	public OrderItemDto getOrderItem(Long id)
	{
		ApiResponse<OrderItemDto> response = null;
		try {
		   response=	orderClient.getOrderItem(id);
		} catch (FeignException.NotFound e) {
			throw new ReviewException("Order Item Not Found", HttpStatus.NOT_FOUND);
		}
		return response.getData();
		
	}
	
	
	
}
