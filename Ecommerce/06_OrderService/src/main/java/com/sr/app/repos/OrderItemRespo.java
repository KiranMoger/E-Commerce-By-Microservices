package com.sr.app.repos;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.sr.app.entity.OrderItems;

public interface OrderItemRespo  extends JpaRepository<OrderItems, Long>{

	@Query("SELECT oi.productId, SUM(oi.quantity),SUM(oi.price) " +
	           "FROM OrderItems oi " +
	           "GROUP BY oi.productId " +
	           "ORDER BY SUM(oi.quantity) DESC")
	    List<Object[]> findTopProducts();
	    
	    @Query("SELECT oi.productId, SUM(oi.quantity),SUM(oi.price) " +
	            "FROM OrderItems oi " +
	            "WHERE oi.shopId = :shopId " +
	            "GROUP BY oi.productId " +
	            "ORDER BY SUM(oi.quantity) DESC")
	     List<Object[]> findTopProductsByShopId(String shopId);
	
	
}
