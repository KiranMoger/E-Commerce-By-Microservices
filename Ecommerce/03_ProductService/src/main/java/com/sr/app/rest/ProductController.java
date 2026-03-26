package com.sr.app.rest;

import java.util.Arrays;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.sr.app.dto.ProductDto;
import com.sr.app.exception.ProductException;
import com.sr.app.response.ApiResponse;
import com.sr.app.service.IProductService;

@RestController
@RequestMapping("/api/product")
public class ProductController {

	
	@Autowired
	private IProductService productService;
	
	
	@PostMapping("/secure/")
	public ResponseEntity<?> createProduct(
			@RequestParam String name,
			@RequestParam String description,
			@RequestParam Double cost,
			@RequestParam Long stocks,
			@RequestHeader("X-User-Id") String userId,
			@RequestParam List<String> categoryIds,
			@RequestPart MultipartFile img,
			@RequestParam List<String> otherImgs,
			@RequestParam String hashTags
			
			)
	{
		productService.create(name, description, cost, stocks, userId, categoryIds, img, otherImgs, Arrays.asList(hashTags.split(",")));
		return ResponseEntity.ok(new ApiResponse<>("success","New product Created Sucessfully",null));
	}
	
	
	@GetMapping("/secure/all")
	public ResponseEntity<?> getProducts(
			@RequestParam(required = false) String q,
			@RequestParam(required = false) String categoryId,
			@RequestParam(required = false) Double minCost,
			@RequestParam(required = false) Double maxCost,
			@RequestParam(required = false) String status,
			@RequestParam(required =  false,defaultValue = "0") Integer page,
			@RequestParam(required = false,defaultValue = "10") Integer limit
			)
	{
	  Page<ProductDto> products = productService.findAll(q, categoryId, minCost, maxCost, status,page,limit);
	  return ResponseEntity.ok(new ApiResponse<>("success","data",products));
	}
	
	@GetMapping("/public/all")
	public ResponseEntity<?> getProducts(
			@RequestParam(required = false) String q,
			@RequestParam(required = false) String categoryIds,
			@RequestParam(required = false) String tags,
			@RequestParam(required = false) Double minCost,
			@RequestParam(required = false) Double maxCost,
			@RequestParam(required = false) String sortBy,
			@RequestParam(required =  false,defaultValue = "0") Integer page,
			@RequestParam(required = false,defaultValue = "10") Integer limit
			)
	{
	  Page<ProductDto> products = productService.findAll(q,categoryIds!=null ? Arrays.asList(categoryIds.split(",")) : null,tags == null? null : Arrays.asList(tags.split(",")), minCost, maxCost, sortBy, page, limit);
	  return ResponseEntity.ok(new ApiResponse<>("success","data",products));
	}
	
	
	@GetMapping("/secure/seller/all")
	public ResponseEntity<?> getSellerProduct(
			@RequestHeader("X-User-Id") String userId,
			@RequestHeader("X-User-Role") String role,
			@RequestParam(required = false) String q,
			@RequestParam(required =  false,defaultValue = "0") Integer page,
			@RequestParam(required = false,defaultValue = "10") Integer limit)
	{
		if(!"SELLER".equalsIgnoreCase(role))
		{
			throw new ProductException("Access Denied", HttpStatus.UNAUTHORIZED);
		}
		Page<ProductDto> products = productService.findSellerProduct(q, userId, page, limit);
		 return ResponseEntity.ok(new ApiResponse<>("success","data",products));
	}
	
	
	@GetMapping("/public/{id}")
	public ResponseEntity<?> getProduct(@PathVariable String id)
	{
		ProductDto productDto = productService.getById(id);
		return ResponseEntity.ok(new ApiResponse<>("success","Product data",productDto));
		
	}
	
	
	@PutMapping("/secure/{id}/block")
	public ResponseEntity<?> blockProduct(@PathVariable String id,
			@RequestHeader("X-User-Id") String userId,
			@RequestHeader("X-User-Role") String role)
	{
	  productService.blockProduct(id, userId, role);
	  return ResponseEntity.ok(new ApiResponse<>("success","Product Blokced Succcessfully",null));
	}
	

	@PutMapping("/secure/{id}/unblock")
	public ResponseEntity<?> unBlockProduct(@PathVariable String id,
			@RequestHeader("X-User-Id") String userId,
			@RequestHeader("X-User-Role") String role)
	{
	  productService.unblockProduct(id, userId, role);
	  return ResponseEntity.ok(new ApiResponse<>("success","Product Un Blokced Succcessfully",null));
	}
	
	
	
	@PutMapping("/secure/{id}/stock")
	public ResponseEntity<?> decrementStock(@PathVariable String id,@RequestParam Integer count){
		productService.stockDecrement(id,count);
		return ResponseEntity.ok(new ApiResponse<>("success","Prouct Stock Updated",null));
	}
	
	
	
	@PutMapping("/secure/{id}/rating")
	public ResponseEntity<?> updateRating(
			@RequestHeader("X-User-Id") String userId,
			@PathVariable(name = "id") String productId,
			@RequestParam Double rating)
	{
		productService.rateProduct(productId, rating);
		return ResponseEntity.ok(new ApiResponse<>("success","Product Rated Successfully",null));
	}
	
	
	@GetMapping("/")
	public String hello()
	{
		return "Hello";
	}
	
}
