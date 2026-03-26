package com.sr.app.repos;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.sr.app.entity.CouponUsage;

public interface CouponUsageRepo extends JpaRepository<CouponUsage, Long> {
	
	List<CouponUsage> findByUserId(String userId);
	
	@Query("SELECT c FROm CouponUsage c WHERE c.coupon.id =:couponId")
    List<CouponUsage> findByCoupon(String couponId);

}
