package com.sr.app.feign;

import java.util.List;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;

import com.sr.app.dto.CartDto;
import com.sr.app.response.ApiResponse;

@FeignClient(name = "cart-service" ,path = "/api/cart")
public interface CartFeign {

	@GetMapping("/secure/")
	public ApiResponse<List<CartDto>> findCartItemsByUser(@RequestHeader("X-User-Id") String userId);
	
	@DeleteMapping("/secure/by/user/{id}")
	public ApiResponse<?> deleteUserCartItems(@PathVariable String id);
	
}
