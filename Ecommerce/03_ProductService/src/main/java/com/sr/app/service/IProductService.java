package com.sr.app.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

import com.sr.app.dto.ProductDto;

public interface IProductService {
	
   public ProductDto create(String name, String description, Double cost, Long stocks, String ownerId,
			List<String> categoryIds, MultipartFile mainImg, List<String> otherImgs , List<String> hashTags);
  
   public void blockProduct(String productId,String userId,String role);
   public void unblockProduct(String productId,String userId,String role);
   public ProductDto update(String description,Double cost,Long stacks);
   
   public void rateProduct(String productId,Double rating);
   
   public void stockDecrement(String productId,Integer count);
   
   public ProductDto getById(String id);
   
   public Page<ProductDto> findAll(String q,String categoryId,Double minCost,Double maxCost,String status,Integer page,Integer limit);
 
   public Page<ProductDto> findSellerProduct(String q,String ownerId,Integer page,Integer limit);
   
   public Page<ProductDto> findAll(String q,List<String> categoryId,List<String> tags,Double minCost,Double maxCost,String sortBy , Integer page,Integer limit);
}
