package com.sr.app.rest;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.sr.app.exception.ProductException;
import com.sr.app.request.CreateBannerRequest;
import com.sr.app.response.ApiResponse;
import com.sr.app.service.IBannerService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/banner")
public class BannerController {

	@Autowired
	private IBannerService  bannerService;
	
	@PostMapping("/secure/")
	public ResponseEntity<?> createNewBanner(
			@RequestHeader("X-User-Role") String role,
			@RequestBody @Valid CreateBannerRequest request,
			BindingResult bindingResult)
	{
		if(!"ADMIN".equalsIgnoreCase(role))
		{
			throw new ProductException("Access Denied", HttpStatus.UNAUTHORIZED);
		}
		
		if(bindingResult.hasErrors())
		{
			throw new ProductException("Invalid Input Data", HttpStatus.BAD_REQUEST);
		}
		bannerService.create(request);
		return ResponseEntity.ok(new ApiResponse<>("success","New Banner Created Successfully",null));
		
	}
	
	@DeleteMapping("/secure/{id}")
	public ResponseEntity<?> deleteBanner(@PathVariable Long id)
	{
		bannerService.delete(id);
		return ResponseEntity.ok(new ApiResponse<>("success","Banner Deleted Successfully",null));
	}
	
	@GetMapping("/public")
	public ResponseEntity<?> getBanners()
	{
		return ResponseEntity.ok( new ApiResponse<>("success","Banners" ,bannerService.getAll()));
	}
	
	
	
}
