package com.sr.app.rest;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.sr.app.response.ApiResponse;
import com.sr.app.service.ICartService;

@RestController
@RequestMapping("/api/cart")
public class CartController {
	
	@Autowired
	private ICartService cartService;

	@PostMapping("/secure/")
	public ResponseEntity<?> addToCart(@RequestHeader("X-User-Id") String userId,@RequestParam String productId)
	{
		cartService.add(userId, productId);
		
		return ResponseEntity.ok(new ApiResponse<>("success","Item Added to cart Successfully",null));
	}
	
	@DeleteMapping("/secure/{id}")
	public ResponseEntity<?> deleteItem(@PathVariable String id)
	{
	  cartService.delete(id);
	  return  ResponseEntity.ok(new ApiResponse<>("success","Item deleted from cart Successfully",null));
	}
	
	
	@DeleteMapping("/secure/by/user/{id}")
	public ResponseEntity<?> emptyUserCart(@PathVariable String id)
	{
		cartService.deleteByUserId(id);
		 return  ResponseEntity.ok(new ApiResponse<>("success","Items from cart deleted Successfully",null));
	}
	
	
	@GetMapping("/secure/")
	public ResponseEntity<?> findAllCartItems(@RequestHeader("X-User-Id") String userId)
	{
		 return  ResponseEntity.ok(new ApiResponse<>("success","Cart Data",cartService.findByUser(userId)));
	}
	
}
