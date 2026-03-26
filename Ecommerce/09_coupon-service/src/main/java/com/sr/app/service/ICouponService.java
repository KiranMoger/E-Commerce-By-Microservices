package com.sr.app.service;

import java.util.List;

import com.sr.app.dto.CouponDto;
import com.sr.app.dto.CouponUsageDto;
import com.sr.app.request.CreateCouponRequest;

public interface ICouponService {
	
	public CouponDto create(CreateCouponRequest request);
	public List<CouponDto> coupons();
	public CouponDto verifyCoupon(String userId,String code);
    public List<CouponUsageDto> couponUsage(String couponId);
    public boolean applyCoupon(String userId,String couponId);
    
	

}
