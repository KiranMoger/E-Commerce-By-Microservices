package com.sr.app.rest;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.sr.app.request.ReviewRequest;
import com.sr.app.response.ApiResponse;
import com.sr.app.service.IReviewService;

@RestController
@RequestMapping("/api/review")
public class ReviewController {

	@Autowired
	private IReviewService reviewService;
	
	@PostMapping("/secure")
	public ResponseEntity<?> create(
			@RequestHeader("X-User-Id") String userId,
			@RequestBody ReviewRequest request){
		
		reviewService.add(userId, request.getOrderId(), request.getOrderItemId(),request.getRating(), request.getDescription());
		
		return ResponseEntity.ok(new ApiResponse<>("success","Review Added Successfully",null));
		
		
	}
	
	@GetMapping("/public/product/{id}")
	public ResponseEntity<?> getProductReviews(@PathVariable String id,
			@RequestParam(defaultValue = "0",required = false) Integer page,
			@RequestParam(defaultValue = "10",required = false) Integer limit)
	{
		return ResponseEntity.ok(new ApiResponse<>("success","Reviews",reviewService.reviewsByProduct(id, page, limit)));
		
	}
	
	@GetMapping("/public/")
	public ResponseEntity<?> getReviews(
			@RequestParam(defaultValue = "0",required = false) Integer page,
			@RequestParam(defaultValue = "10",required = false) Integer limit)
	{
		return ResponseEntity.ok(new ApiResponse<>("success","Reviews",reviewService.reviews(page, limit)));
		
	}
	
}
