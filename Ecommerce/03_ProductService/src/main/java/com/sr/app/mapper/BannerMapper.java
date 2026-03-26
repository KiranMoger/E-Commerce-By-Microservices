package com.sr.app.mapper;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.sr.app.dto.BannersDto;
import com.sr.app.entity.Banners;

@Component
public class BannerMapper {

	
	@Autowired
	private ModelMapper modelMapper;
	
	
	public BannersDto toDto(Banners banners)
	{
		return modelMapper.map(banners, BannersDto.class);
	}
	
	public Banners toEntity(BannersDto bannersDto)
	{
		return modelMapper.map(bannersDto, Banners.class);
	}
	
}
