package com.sr.app.service;

import org.springframework.data.domain.Page;

import com.sr.app.dto.ReviewDto;

public interface IReviewService {

	
	public ReviewDto add(String userId,String orderId,Long itemid,Double rating,String reviewDescription);
	public Page<ReviewDto> reviewsByProduct(String productId,Integer page,Integer limit);
	public Page<ReviewDto> reviews(Integer page,Integer limit);
	
	
}
