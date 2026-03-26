package com.sr.app.serviceImpl;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.sr.app.dto.CategoryDto;
import com.sr.app.entity.Category;
import com.sr.app.exception.ProductException;
import com.sr.app.mapper.CategoryMapper;
import com.sr.app.repo.CategoryRepo;
import com.sr.app.service.ICategoryService;
import com.sr.app.utils.CloudinaryService;
import com.sr.app.utils.IdGenerator;


@Service
public class CategoryServiceImpl implements ICategoryService {

	

	@Autowired
	private CategoryMapper categoryMapper;
	
	@Autowired
	private CloudinaryService cloudinaryService;
	
	@Autowired
	private CategoryRepo categoryRepo;
	
	@Override
	public CategoryDto createCategory(String name, MultipartFile img) {
		// TODO Auto-generated method stub
		
		Category category = new Category();
		category.setCategoryId(IdGenerator.getRandomId());
		category.setName(name);
		if(img !=null)
		{
			Map<String, Object> uploadResponse = cloudinaryService.uploadImage(img);
			category.setImgId(uploadResponse.get("public_id").toString());
			category.setImgUrl(uploadResponse.get("secure_url").toString());
		}
		
		category  = categoryRepo.save(category); 
		
		
		return categoryMapper.toDto(category);
	}

	@Override
	public CategoryDto blockCategory(String categoryid) {
		
		Category category = categoryRepo.findByCategoryId(categoryid).orElse(null);
		if(category ==null)
		{
			throw new ProductException("Category Not Found", HttpStatus.NOT_FOUND);
		}
		
		category.setIsActive(false);
		return categoryMapper.toDto(categoryRepo.save(category));
	}

	@Override
	public CategoryDto unBlockCategory(String categoryid) {
		Category category = categoryRepo.findByCategoryId(categoryid).orElse(null);
		if(category ==null)
		{
			throw new ProductException("Category Not Found", HttpStatus.NOT_FOUND);
		}
		
		category.setIsActive(true);
		return categoryMapper.toDto(categoryRepo.save(category));
	}

	@Override
	public CategoryDto updateCategory(String categoryid,String name, MultipartFile img) {
		Category category = categoryRepo.findByCategoryId(categoryid).orElse(null);
		if(category ==null)
		{
			throw new ProductException("Category Not Found", HttpStatus.NOT_FOUND);
		}
		category.setName(name);
		if(img !=null)
		{
			Map<String, Object> uploadResponse = cloudinaryService.uploadImage(img);
			category.setImgUrl(uploadResponse.get("public_id").toString());
			category.setImgId(uploadResponse.get("secure_url").toString());
		}
		return categoryMapper.toDto(categoryRepo.save(category));
	}

	@Override
	public Page<CategoryDto> findAll(String q,Integer page, Integer limit) {
		
      Pageable pageable = PageRequest.of(page, limit);
		
		return categoryRepo.findByNameStartingWith(q, pageable).map(t->categoryMapper.toDto(t));
	}

}
