package com.sr.app.serviceImpl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.sr.app.dto.BannersDto;
import com.sr.app.entity.Banners;
import com.sr.app.exception.ProductException;
import com.sr.app.mapper.BannerMapper;
import com.sr.app.repo.BannerRepo;
import com.sr.app.request.CreateBannerRequest;
import com.sr.app.service.IBannerService;

@Service
public class BannerServiceimpl implements IBannerService {

	@Autowired
	private BannerRepo bannerRepo;
	
	@Autowired
	private BannerMapper bannerMapper;

	@Override
	public BannersDto create(CreateBannerRequest request) {
		
		Banners banners = new Banners();
		banners.setButtonName(request.getButtonName());
		banners.setDescription(request.getDescription());
		banners.setImageUrl(request.getImageUrl());
		banners.setOpenLink(request.getOpenLink());
		banners.setSubTitle(request.getSubTitle());
		banners.setTitle(request.getTitle());
		return bannerMapper.toDto(bannerRepo.save(banners));
	}

	@Override
	public void delete(Long id) {
		// TODO Auto-generated method stub
		if(bannerRepo.findById(id).isEmpty())
		{
			throw new ProductException("Banner Not Found", HttpStatus.NOT_FOUND);
		}
		bannerRepo.deleteById(id);
		
	}

	@Override
	public List<BannersDto> getAll() {
		return bannerRepo.findAll().stream().map(d->bannerMapper.toDto(d)).toList();
	}
}
