package com.sr.app.serviceImpl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sr.app.dto.OrderDto;
import com.sr.app.dto.OrderItemDto;
import com.sr.app.dto.ReviewDto;
import com.sr.app.entity.Review;
import com.sr.app.exception.ReviewException;
import com.sr.app.mapper.ReviewMapper;
import com.sr.app.repos.ReviewRepo;
import com.sr.app.service.IReviewService;
import com.sr.app.service.OrderService;
import com.sr.app.service.ProductService;
import com.sr.app.utils.IdGenerator;

@Service
public class ReviewServiceimpl implements IReviewService {

	
	@Autowired
	private ReviewRepo reviewRepo;
	
	@Autowired
	private OrderService orderService;
	
	@Autowired
	private ReviewMapper reviewMapper;
	
	
	@Autowired
	private ProductService productService;
	
	
	@Transactional
	@Override
	public ReviewDto add(String userId,String orderId,Long itemid,Double rating,String reviewDescription) {
		
		
		OrderItemDto orderItemDto = orderService.getOrderItem(itemid);
		
		
		if(orderItemDto ==null)
		{
			throw new ReviewException("Order Item Not Found", HttpStatus.NOT_FOUND);
		}
		
		if(orderItemDto.isReviewed())
		{
			throw new ReviewException("Order is already reviewed", HttpStatus.BAD_REQUEST);
		}
		
		Review review = new Review();
		review.setOrderId(orderId);
		review.setProductId(orderItemDto.getProductId());
		review.setRating(rating);
		review.setReviewDescription(reviewDescription);
		review.setReviewId(IdGenerator.getRandomId());
		review.setUserId(userId);
	    review =reviewRepo.save(review);
	    
	    productService.rateproduct(userId, orderItemDto.getProductId(), rating);
	    orderService.reviewOrderItem(orderItemDto.getId());
		
		return reviewMapper.toDto(review);
	}
	
	@Override
	public Page<ReviewDto> reviewsByProduct(String productId, Integer page, Integer limit) {
		
		Pageable pageable = PageRequest.of(page, limit , Sort.by("createAt").descending());
		
		return reviewRepo.findByProductId(productId, pageable).map(r->reviewMapper.toDto(r));
	}
	
	@Override
	public Page<ReviewDto> reviews(Integer page, Integer limit) {
         Pageable pageable = PageRequest.of(page, limit , Sort.by("createAt").descending());
		
		return reviewRepo.findAll(pageable).map(r->reviewMapper.toDto(r));
	}
	
	

}
