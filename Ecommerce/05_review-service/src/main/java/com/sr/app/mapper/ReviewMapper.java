package com.sr.app.mapper;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.sr.app.dto.ReviewDto;
import com.sr.app.entity.Review;
import com.sr.app.service.OrderService;
import com.sr.app.service.ProductService;
import com.sr.app.service.UserService;

@Component
public class ReviewMapper {

	@Autowired
	private ModelMapper modelMapper;
	
	@Autowired
	private ProductService productService;
	
	@Autowired
	private UserService userService;
	
	@Autowired
	private OrderService orderService;
	
	public ReviewDto toDto(Review review)
	{
		ReviewDto reviewDto = modelMapper.map(review, ReviewDto.class);	
		if(review.getProductId()!=null)
		{
			reviewDto.setProduct(productService.findByProductId(review.getProductId()));
		}
		if(review.getUserId()!=null)
		{
			reviewDto.setUser(userService.findById(review.getUserId()));
		}
		if(review.getOrderId()!=null)
		{
			reviewDto.setOrder(orderService.findById(review.getOrderId()));
		}
		
		return reviewDto;
		
	}
	
}
