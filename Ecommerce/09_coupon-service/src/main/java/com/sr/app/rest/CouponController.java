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

import com.sr.app.request.CreateCouponRequest;
import com.sr.app.response.ApiResponse;
import com.sr.app.service.ICouponService;

@RestController
@RequestMapping("/api/coupon")
public class CouponController {
	
	@Autowired
	private ICouponService couponService;
	
	@PostMapping("/secure")
	public ResponseEntity<?> createCoupon(@RequestBody CreateCouponRequest request){
		
		couponService.create(request);
		return ResponseEntity.ok(new ApiResponse<>("success","Coupon Created Successfully",null));
		
	}
	
	
	@GetMapping("/public")
	public ResponseEntity<?> getAllCoupons()
	{
		return ResponseEntity.ok(new ApiResponse<>("success","Coupons",couponService.coupons()));
	}
	
	@GetMapping("/public/{id}/usage")
	public ResponseEntity<?> getCouponUsage(@PathVariable String id)
	{
		
		return ResponseEntity.ok(new ApiResponse<>("success","Coupons",couponService.couponUsage(id)));
	}
	
	@PostMapping("/secure/apply")
	public ResponseEntity<?> applyCoupon(@RequestHeader("X-User-Id") String userId, @RequestParam String couponId) {
		return ResponseEntity.ok(new ApiResponse<>("success","Coupon Applied Successfully",couponService.applyCoupon(userId, couponId)));
	}
	
	@PostMapping("/secure/verify")
	public ResponseEntity<?> verifyCoupon(@RequestHeader("X-User-Id") String userId, @RequestParam String code) {
		return ResponseEntity.ok(new ApiResponse<>("success","Coupon Verified Successfully",couponService.verifyCoupon(userId, code)));
	}
	

}
