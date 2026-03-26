package com.sr.app.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.sr.app.dto.ProductDto;
import com.sr.app.feign.ProductClient;
import com.sr.app.response.ApiResponse;

@Service
public class ProductService {

	@Autowired
	private ProductClient productClient;
	
	
	public ProductDto findByProductId(String productId)
	{
		ApiResponse<ProductDto> response = null;
		
		try {
			response = productClient.findByProductId(productId);
		} catch (Exception e) {
			return null;
		}
		
		return response.getData();
	}
	

	
}
