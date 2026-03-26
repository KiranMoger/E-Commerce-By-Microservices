package com.sr.app.dto;

import java.time.LocalDate;

import lombok.Data;

@Data
public class CouponDto 
{
	
	private String couponId;
    private String code;
    private double discountAmount; // or BigDecimal
    private LocalDate expiryDate;
    private boolean isActive;
    private Integer usagePerUser;

}
