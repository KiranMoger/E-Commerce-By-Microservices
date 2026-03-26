package com.sr.app.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.sr.app.dto.ProductDto;
import com.sr.app.feign.ProductClient;
import com.sr.app.response.ApiResponse;

import feign.FeignException;

@Service
public class ProductService {

	@Autowired
	private ProductClient productClient;
	
	
	public ProductDto findByProductId(String productId)
	{
		ApiResponse<ProductDto> response = null;
		
		try {
			response = productClient.findByProductId(productId);
		} catch (FeignException e) {
			e.printStackTrace();
			return null;
		}
		
		return response.getData();
	}
	
	
	public void decrementStock(String id,Integer count)
	{
		try {
			productClient.decrementStock(id , count);
			System.out.println("Done");
		} catch (FeignException e) {
			// TODO: handle exception
			e.printStackTrace();
		}
	}
	

	
}
