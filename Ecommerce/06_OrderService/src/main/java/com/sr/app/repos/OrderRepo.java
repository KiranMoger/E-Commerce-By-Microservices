package com.sr.app.repos;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.sr.app.entity.Orders;

public interface OrderRepo extends JpaRepository<Orders, String> {

    // 1. Find all orders (JpaRepository already provides findAll())
    // List<Orders> findAll();

    // 2. Find all orders by shopId with optional status filter
    @Query("SELECT DISTINCT o FROM Orders o " +
           "JOIN o.orderItems oi " +
           "WHERE oi.shopId = :shopId " +
           "AND (:status IS NULL OR o.status = :status)")
    Page<Orders> findAllByShopIdAndStatus(@Param("shopId") String shopId,
                                          @Param("status") String status,
                                          Pageable pageable);

    // 3. Find all orders by userId with optional status filter
    Page<Orders> findByUserIdAndStatus(String userId, String status,Pageable pageable);

    // If you want to allow status filter as optional:
    @Query("SELECT o FROM Orders o " +
           "WHERE o.userId = :userId " +
           "AND (:status IS NULL OR o.status = :status)")
    Page<Orders> findByUserIdAndOptionalStatus(@Param("userId") String userId,
                                               @Param("status") String status,
                                               Pageable pageable);
    
    @Query("SELECT COUNT(DISTINCT o) FROM Orders o JOIN o.orderItems oi WHERE oi.shopId = :shopId")
    Long countByShopId(@Param("shopId") String shopId);
    
    @Query("SELECT COUNT(DISTINCT o) FROM Orders o JOIN o.orderItems oi WHERE oi.shopId = :shopId AND o.status = :status")
    Long countByShopIdAndStatus(@Param("shopId") String shopId, @Param("status") String status);
    
    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Orders o JOIN o.orderItems oi WHERE oi.shopId = :shopId")
    Double getTotalRevenueByShopId(@Param("shopId") String shopId);
    
    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Orders o JOIN o.orderItems oi WHERE oi.shopId = :shopId AND YEAR(o.createdAt) = YEAR(CURRENT_DATE) AND MONTH(o.createdAt) = MONTH(CURRENT_DATE)")
    Double getThisMonthRevenueByShopId(@Param("shopId") String shopId);
    
    // Count methods for all shops (admin)
    @Query("SELECT COUNT(o) FROM Orders o")
    Long countAll();
    
    @Query("SELECT COUNT(o) FROM Orders o WHERE o.status = :status")
    Long countByStatus(@Param("status") String status);
    
    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Orders o")
    Double getTotalRevenue();
    
    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Orders o WHERE YEAR(o.createdAt) = YEAR(CURRENT_DATE) AND MONTH(o.createdAt) = MONTH(CURRENT_DATE)")
    Double getThisMonthRevenue();
    
}
