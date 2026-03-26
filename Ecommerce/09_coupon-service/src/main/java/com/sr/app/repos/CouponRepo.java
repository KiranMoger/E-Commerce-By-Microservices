package com.sr.app.repos;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.sr.app.entity.Coupon;

public interface CouponRepo extends JpaRepository<Coupon, String> {
	
	List<Coupon> findByIsActiveTrue();
	
	Coupon findByCode(String code);

}
