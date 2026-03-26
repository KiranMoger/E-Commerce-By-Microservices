package com.sr.app.repos;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.sr.app.entity.Review;


public interface ReviewRepo extends JpaRepository<Review,String> {
	
	
	Page<Review> findByProductId(String productId,Pageable pageable);
	

}
