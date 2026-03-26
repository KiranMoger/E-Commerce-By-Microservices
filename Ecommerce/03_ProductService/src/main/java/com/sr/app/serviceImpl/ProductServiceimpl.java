package com.sr.app.serviceImpl;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.sr.app.dto.ProductDto;
import com.sr.app.entity.Category;
import com.sr.app.entity.Product;
import com.sr.app.exception.ProductException;
import com.sr.app.mapper.ProductMapper;
import com.sr.app.repo.CategoryRepo;
import com.sr.app.repo.ProductRespo;
import com.sr.app.service.IProductService;
import com.sr.app.utils.CloudinaryService;
import com.sr.app.utils.IdGenerator;

@Service
public class ProductServiceimpl implements IProductService {
	
	
	@Autowired
	private CloudinaryService cloudinaryService;

	@Autowired
	private CategoryRepo categoryRepo;
	
	@Autowired
	private ProductRespo productRespo;
	
	@Autowired
	private ProductMapper productMapper;
	
	@Override
	public ProductDto create(
			String name, 
			String description, 
			Double cost, 
			Long stocks, 
			String ownerId,
			List<String> categoryIds, MultipartFile mainImg, List<String> otherImgs ,List<String> hastags) {
		// TODO Auto-generated method stub
		
		Product product = new Product();
	    List<Category> categories=new ArrayList<>();
		
		categoryIds.forEach(id->{
			Category category = categoryRepo.findByCategoryId(id).orElse(null);
			if(category ==null)
			{
				throw new ProductException("Category "+id+" Not FOund", HttpStatus.NOT_FOUND);
			}
			categories.add(category);
		});
		
		product.setCategories(categories);
		product.setCost(cost);
		product.setDescription(description);
	

		Map<String, Object> uploadResponse = cloudinaryService.uploadImage(mainImg);
		product.setImgId(uploadResponse.get("public_id").toString());
		product.setMainImgUrl(uploadResponse.get("secure_url").toString());
		
		product.setName(name);
		product.setOtherImgs(otherImgs);
		product.setHashTags(hastags);
		product.setOwnerId(ownerId);
		product.setProductId(IdGenerator.getRandomId());
		product.setStatus("AVAILABLE");
		product.setStocks(stocks);
	 			
		return productMapper.toDto(productRespo.save(product));
	}

	@Override
	public void blockProduct(String productId,String userId,String role) {
		
			
		
		Product product = productRespo.findByProductId(productId).orElse(null);
		if(product ==null)
		{
			throw new ProductException("Product Not Found", HttpStatus.NOT_FOUND);
		}
		if(role !=null && role.toUpperCase().equals("SELLER") && !product.getOwnerId().equals(userId))
		{
		  throw new ProductException("Your are not Allowed to Block this product", HttpStatus.BAD_REQUEST);
		}
		
		product.setStatus("UNAVAILABLE");
	    productRespo.save(product);
	}

	@Override
	public void unblockProduct(String productId,String userId,String role) {
		Product product = productRespo.findByProductId(productId).orElse(null);
		if(product ==null)
		{
			throw new ProductException("Product Not Found", HttpStatus.NOT_FOUND);
		}
		if(role !=null && role.toUpperCase().equals("SELLER") && !product.getOwnerId().equals(userId))
		{
		  throw new ProductException("Your are not Allowed to UnBlock this product", HttpStatus.BAD_REQUEST);	
		}
		
		product.setStatus("AVAILABLE");
	    productRespo.save(product);
		
	}

	@Override
	public ProductDto update(String description, Double cost, Long stacks) {
		// TODO Auto-generated method stub
		return null;
	}

	@Override
	public Page<ProductDto> findAll(String q, String categoryId, Double minCost, Double maxCost, String status,Integer page,Integer limit) {
		
		Pageable pageable = PageRequest.of(page, limit);
		return productRespo.findAllWithFilters(q, categoryId, minCost, maxCost, status, pageable).map(p->productMapper.toDto(p));
	}

	@Override
	public ProductDto getById(String id) {
		
		Product product = productRespo.findByProductId(id).orElse(null);
		
		if(product == null)
		{
			throw new ProductException("Product not Found", HttpStatus.NOT_FOUND);
		}
		
		
		return productMapper.toDto(product);
	}

	@Override
	public Page<ProductDto> findSellerProduct(String q,String ownerId, Integer page, Integer limit) {
		// TODO Auto-generated method stub
		Pageable pageable = PageRequest.of(page, limit);
		return productRespo.findSellerProduct(q, ownerId, pageable).map(p->productMapper.toDto(p));
	}
	
	
	@Override
	public Page<ProductDto> findAll(String q, List<String> categoryId, List<String> tags, Double minCost,
			Double maxCost,String sortBy, Integer page, Integer limit) {
		// TODO Auto-generated method stub
		
		 Pageable pageable = createPageable(sortBy, page, limit);
		
		return productRespo.findAllWithFilters(q, categoryId, tags, minCost, maxCost, pageable).map(p->productMapper.toDto(p));
	}

	
	@Override
	public void rateProduct(String productId, Double rating) {
	    Product product = productRespo.findByProductId(productId)
	            .orElseThrow(() -> new ProductException("Product Not Found", HttpStatus.NOT_FOUND));

	    long oldCount = product.getReviewCount();
	    double oldRating = product.getRating();

	    // New average rating
	    double newRating = ((oldRating * oldCount) + rating) / (oldCount + 1);

	    // Round to 1 decimal place
	    newRating = Math.round(newRating * 10.0) / 10.0;

	    product.setRating(newRating);
	    product.setReviewCount(oldCount + 1);

	    productRespo.save(product);
	}
	
	@Override
	public void stockDecrement(String productId,Integer count) {
		
		Product product = productRespo.findByProductId(productId).orElse(null);
		if(product == null)
		{
			throw new ProductException("Product Not Found", HttpStatus.NOT_FOUND);
		}
		
//		System.out.println("Reduced");
		
		product.setStocks(product.getStocks() - count);
		productRespo.save(product);
		
	}


	
	private Pageable createPageable(String sortBy, int page, int size) {
        Sort sort = getSortingStrategy(sortBy);
        return PageRequest.of(page, size, sort);
    }

    private Sort getSortingStrategy(String sortBy) {
        if (sortBy == null) {
            return Sort.by(Sort.Direction.DESC, "createdAt");
        }
        
        return switch (sortBy.toLowerCase()) {
            case "price_high_low" -> Sort.by(Sort.Direction.DESC, "cost");
            case "price_low_high" -> Sort.by(Sort.Direction.ASC, "cost");
            case "rating_high_low" -> Sort.by(Sort.Direction.DESC, "rating");
            case "rating_low_high" -> Sort.by(Sort.Direction.ASC, "rating");
            default -> Sort.by(Sort.Direction.DESC, "createdAt");
        };
    }

	

	

}
