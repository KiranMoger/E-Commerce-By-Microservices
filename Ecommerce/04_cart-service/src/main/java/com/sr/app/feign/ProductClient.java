package com.sr.app.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.sr.app.dto.ProductDto;
import com.sr.app.response.ApiResponse;

@FeignClient(name = "product-service" ,path = "/api/product")
public interface ProductClient {

	@GetMapping("/public/{id}")
	ApiResponse<ProductDto> findByProductId(@PathVariable String id);
}
