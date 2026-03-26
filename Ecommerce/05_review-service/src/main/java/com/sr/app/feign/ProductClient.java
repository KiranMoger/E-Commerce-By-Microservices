package com.sr.app.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;

import com.sr.app.dto.ProductDto;
import com.sr.app.response.ApiResponse;

@FeignClient(name = "product-service" ,path = "/api/product")
public interface ProductClient {

	@GetMapping("/public/{id}")
	ApiResponse<ProductDto> findByProductId(@PathVariable String id);
	
	@PutMapping("/secure/{id}/rating")
	ApiResponse<?> addRating(
			@RequestHeader("X-User-Id") String userId,
			@PathVariable(name = "id") String productId,
			@RequestParam Double rating
			);

}
