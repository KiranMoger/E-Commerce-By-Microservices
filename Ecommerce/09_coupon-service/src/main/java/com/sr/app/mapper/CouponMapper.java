package com.sr.app.mapper;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.sr.app.dto.CouponDto;
import com.sr.app.entity.Coupon;

@Component
public class CouponMapper {

	@Autowired
	private ModelMapper modelMapper;
	
	public CouponDto toDto(Coupon coupon)
	{
		return modelMapper.map(coupon, CouponDto.class);
	}
	
}
