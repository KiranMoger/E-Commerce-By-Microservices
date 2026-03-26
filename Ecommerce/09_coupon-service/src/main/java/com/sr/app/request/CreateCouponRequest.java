package com.sr.app.request;

import java.time.LocalDate;

import lombok.Data;

@Data
public class CreateCouponRequest {
	
	private String code;

    private double discountAmount; // or BigDecimal

    private LocalDate expiryDate;

    private Integer usagePerUser;

}
