package com.sr.app.serviceImpl;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.sr.app.dto.CouponDto;
import com.sr.app.dto.CouponUsageDto;
import com.sr.app.entity.Coupon;
import com.sr.app.entity.CouponUsage;
import com.sr.app.exception.CouponException;
import com.sr.app.mapper.CouponMapper;
import com.sr.app.mapper.CouponUsageMapper;
import com.sr.app.repos.CouponRepo;
import com.sr.app.repos.CouponUsageRepo;
import com.sr.app.request.CreateCouponRequest;
import com.sr.app.service.ICouponService;
import com.sr.app.utils.IdGenerator;

@Service
public class CouponServiceImpl implements ICouponService{

	@Autowired
	private CouponRepo couponRepo;
	
	@Autowired
	private CouponUsageRepo couponUsageRepo;
	
	@Autowired
	private CouponMapper couponMapper;
	
	@Autowired
	private CouponUsageMapper couponUsageMapper;
	
	@Override
	public CouponDto create(CreateCouponRequest request) {
	
		Coupon coupon = new Coupon();
		coupon.setActive(true);
		coupon.setCode(request.getCode());
		coupon.setCouponId(IdGenerator.getRandomId());
		coupon.setDiscountAmount(request.getDiscountAmount());
		coupon.setExpiryDate(request.getExpiryDate());
		coupon.setUsagePerUser(request.getUsagePerUser());
		
		coupon= couponRepo.save(coupon);
		
		return couponMapper.toDto(coupon);
	}

	@Override
	public List<CouponDto> coupons() {
		return couponRepo.findByIsActiveTrue().stream().map(c->couponMapper.toDto(c)).toList();
	}

	@Override
	public CouponDto verifyCoupon(String userId, String code) {
		
		
		Coupon coupon = couponRepo.findByCode(code);
		if(coupon == null)
		{
			throw new CouponException("Coupon Not Found", HttpStatus.NOT_FOUND);
		}
		
		if(!coupon.isActive())
		{
			throw new CouponException("Invalid coupon", HttpStatus.NOT_FOUND);
		}
		
		if (coupon.getExpiryDate() != null && coupon.getExpiryDate().isBefore(LocalDate.now())) {
	        throw new CouponException("Coupon expired", HttpStatus.BAD_REQUEST);
	    }
		
		if(coupon.getUsagePerUser()!=null)
		{
			List<CouponUsage> usages = couponUsageRepo.findByUserId(userId);
			if(usages.size()>=coupon.getUsagePerUser())
			{
				throw new CouponException("You have reached your max limti to use this coupon", HttpStatus.BAD_REQUEST);
			}
		}
		
		
		
		
		return  couponMapper.toDto(coupon);
		
	}

	@Override
	public List<CouponUsageDto> couponUsage(String couponId) {		
		return couponUsageRepo.findByCoupon(couponId).stream().map(c->couponUsageMapper.toDto(c)).toList();
	}

	@Override
	public boolean applyCoupon(String userId, String couponId) {
		
		Coupon coupon = couponRepo.findById(couponId).orElse(null);
		if(coupon == null)
		{
			throw new CouponException("Coupon Not Found", HttpStatus.NOT_FOUND);
		}
		
		if(!coupon.isActive())
		{
			throw new CouponException("Invalid coupon", HttpStatus.NOT_FOUND);
		}
		
		if (coupon.getExpiryDate() != null && coupon.getExpiryDate().isBefore(LocalDate.now())) {
	        throw new CouponException("Coupon expired", HttpStatus.BAD_REQUEST);
	    }
		
		if(coupon.getUsagePerUser()!=null)
		{
			List<CouponUsage> usages = couponUsageRepo.findByUserId(userId);
			if(usages.size()>=coupon.getUsagePerUser())
			{
				throw new CouponException("You have reached your max limti to use this coupon", HttpStatus.BAD_REQUEST);
			}
		}
		
		CouponUsage couponUsage = new CouponUsage();
		couponUsage.setCoupon(coupon);
		couponUsage.setLastUsed(LocalDateTime.now());
		couponUsage.setUserId(userId);
		couponUsageRepo.save(couponUsage);
		
		
		return true;
	}

}
