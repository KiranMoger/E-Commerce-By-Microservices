package com.sr.app.mapper;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.sr.app.dto.CouponUsageDto;
import com.sr.app.dto.UserDto;
import com.sr.app.entity.CouponUsage;
import com.sr.app.feign.UserClient;

import feign.FeignException;

@Component
public class CouponUsageMapper {

	@Autowired
	private UserClient userClient;
	
	@Autowired
	private ModelMapper modelMapper;
	
	public CouponUsageDto toDto(CouponUsage couponUsage)
	{
		CouponUsageDto couponUsageDto = modelMapper.map(couponUsage, CouponUsageDto.class);
		try {
			UserDto userDto = userClient.findByUserId(couponUsage.getUserId()).getData();
			couponUsageDto.setUser(userDto);
		} catch (FeignException e) {
			// TODO: handle exception
			couponUsageDto.setUser(null);
		}
		
		return couponUsageDto;
		
	}
	
}
