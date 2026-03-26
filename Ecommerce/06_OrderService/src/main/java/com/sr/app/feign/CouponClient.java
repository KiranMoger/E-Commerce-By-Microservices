package com.sr.app.feign;


import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;

import com.sr.app.response.ApiResponse;

@FeignClient(name = "coupon-service" ,path = "/api/coupon")
public interface CouponClient {

	@PostMapping("/secure/apply")
	public ApiResponse<?> applyCoupon(@RequestHeader("X-User-Id") String userId,@RequestParam String couponId);
}
