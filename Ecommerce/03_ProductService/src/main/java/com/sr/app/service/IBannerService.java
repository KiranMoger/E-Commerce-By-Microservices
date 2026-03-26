package com.sr.app.service;

import java.util.List;

import com.sr.app.dto.BannersDto;
import com.sr.app.request.CreateBannerRequest;

public interface IBannerService {

	public BannersDto create(CreateBannerRequest request);
	public void delete(Long id);
	public List<BannersDto> getAll();
	
}
