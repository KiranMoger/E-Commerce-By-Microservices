package com.sr.app.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;

import com.sr.app.dto.OrderDto;
import com.sr.app.dto.OrderItemDto;
import com.sr.app.response.ApiResponse;

@FeignClient(name = "order-service" ,path = "/api/order")
public interface OrderClient {
	
	@GetMapping("/secure/{id}")
	public ApiResponse<OrderDto> findOrder(@PathVariable String id);
	
	@PutMapping("/secure/item/{id}/reviewed")
	public ApiResponse<?> reviewOrderItem(@PathVariable Long id);
	
	@GetMapping("/secure/item/{id}")
	public ApiResponse<OrderItemDto> getOrderItem(@PathVariable Long id);

}
