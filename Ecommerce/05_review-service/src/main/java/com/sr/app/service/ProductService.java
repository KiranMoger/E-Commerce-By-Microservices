package com.sr.app.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.sr.app.dto.ProductDto;
import com.sr.app.exception.ReviewException;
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
		} catch (Exception e) {
			return null;
		}
		
		return response.getData();
	}
	
	public void rateproduct(String userId,String productId,Double rating)
	{
		
		try {
		  productClient.findByProductId(productId);
		} catch (FeignException.NotFound e) {
			throw new ReviewException("Product Not Found", HttpStatus.BAD_REQUEST);
		} catch (FeignException e) {
			throw new ReviewException("Somethign Went Wrong", HttpStatus.BAD_REQUEST);
		}
		
		productClient.addRating(userId, productId, rating);
	}
	
}
