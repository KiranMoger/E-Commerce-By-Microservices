package com.sr.app.rest;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.sr.app.response.ApiResponse;
import com.sr.app.service.ICategoryService;
import com.sr.app.utils.CloudinaryService;

@RestController
@RequestMapping("/api/category")
public class CategoryController {
	
	@Autowired
	private CloudinaryService cloudinaryService;
	
	@Autowired
	private ICategoryService categoryService;

	@PostMapping("/secure/")
	public ResponseEntity<?> createCategory(
			@RequestHeader("X-User-Id") String userId,
			@RequestParam String name,
			@RequestPart MultipartFile img)
	{
		
	   categoryService.createCategory(name, img);
	   
	   return ResponseEntity.ok(new ApiResponse<>("sucess","New Category Created Successfully",null));
	   
		
		
	}
	
	@GetMapping("/public/all")
	public ResponseEntity<?> getCategories(
			@RequestParam(required =  false) String q,
			@RequestParam(required = false,defaultValue = "0") Integer page,
			@RequestParam(required = false,defaultValue = "10") Integer limit)
	{
		return ResponseEntity.ok(new ApiResponse<>("sucess","category data",categoryService.findAll(q, page, limit)));
	}
	
	@GetMapping("/public/hello")
	public String hellor()
	{
		return "Helloo";
	}
	
	
}
