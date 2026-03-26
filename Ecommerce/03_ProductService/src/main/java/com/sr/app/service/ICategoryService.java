package com.sr.app.service;

import org.springframework.data.domain.Page;
import org.springframework.web.multipart.MultipartFile;

import com.sr.app.dto.CategoryDto;

public interface ICategoryService {

	public CategoryDto createCategory(String name,MultipartFile img);
	public CategoryDto blockCategory(String categoryid);
	public CategoryDto unBlockCategory(String categoryid);
	public CategoryDto updateCategory(String categoryid,String name,MultipartFile img);
	public Page<CategoryDto> findAll(String q ,Integer page,Integer limit);
}
