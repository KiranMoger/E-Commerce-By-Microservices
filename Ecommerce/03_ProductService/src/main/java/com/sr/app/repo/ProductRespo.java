package com.sr.app.repo;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.sr.app.entity.Product;
import com.sr.app.entity.Category;

import java.util.List;
import java.util.Optional;

public interface ProductRespo extends JpaRepository<Product, Long> {

    Optional<Product> findByProductId(String productId);

    Page<Product> findByCategories(Category category, Pageable pageable);

    Page<Product> findByCostBetween(Double minCost, Double maxCost, Pageable pageable);
    
    @Query("""
    	    SELECT DISTINCT p FROM Product p
    	    LEFT JOIN p.categories c
    	    WHERE (:q IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :q, '%')) 
    	                     OR LOWER(p.description) LIKE LOWER(CONCAT('%', :q, '%')))
    	      AND (:categoryId IS NULL OR c.categoryId = :categoryId)
    	      AND (:minCost IS NULL OR p.cost >= :minCost)
    	      AND (:maxCost IS NULL OR p.cost <= :maxCost)
    	      AND (:status IS NULL OR p.status = :status)
    	""")
    	Page<Product> findAllWithFilters(@Param("q") String q,
    	                                 @Param("categoryId") String categoryId,
    	                                 @Param("minCost") Double minCost,
    	                                 @Param("maxCost") Double maxCost,
    	                                 @Param("status") String status,
    	                                 Pageable pageable);
    
    @Query("""
    	    SELECT DISTINCT p FROM Product p
    	    LEFT JOIN p.categories c
    	    WHERE (:q IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :q, '%')) 
    	                     OR LOWER(p.description) LIKE LOWER(CONCAT('%', :q, '%')))
    	      AND (:ownerId IS NULL OR p.ownerId =:ownerId)
    	""")
    	Page<Product> findSellerProduct(@Param("q") String q,
    	                                 @Param("ownerId") String ownerId,
    	                                 Pageable pageable);
    
    @Query("""
            SELECT DISTINCT p FROM Product p
            LEFT JOIN p.categories c
            LEFT JOIN p.hashTags t
            WHERE (:q IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :q, '%')) 
                             OR LOWER(p.description) LIKE LOWER(CONCAT('%', :q, '%')))
              AND (:categoryIds IS NULL OR c.categoryId IN :categoryIds)
              AND (:tags IS NULL OR t IN :tags)
              AND (:minCost IS NULL OR p.cost >= :minCost)
              AND (:maxCost IS NULL OR p.cost <= :maxCost)
        """)
        Page<Product> findAllWithFilters(@Param("q") String q,
                                         @Param("categoryIds") List<String> categoryIds,
                                         @Param("tags") List<String> tags,
                                         @Param("minCost") Double minCost,
                                         @Param("maxCost") Double maxCost,
                                         Pageable pageable);

}
