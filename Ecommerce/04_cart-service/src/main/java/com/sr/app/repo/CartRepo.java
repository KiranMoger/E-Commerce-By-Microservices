package com.sr.app.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.sr.app.entity.Cart;

@Repository
public interface CartRepo extends JpaRepository<Cart, Long> {

    // ✅ Get all carts of a particular user
    List<Cart> findByUserId(String userId);

    // ✅ Find a cart by its cartId
    Optional<Cart> findByCartId(String cartId);

    // ✅ Get all carts containing a particular product
    List<Cart> findByProductId(String productId);

    // ✅ Find a specific cart for a product belonging to a user
    Optional<Cart> findByProductIdAndUserId(String productId, String userId);

    // ✅ Delete cart by cartId
    void deleteByCartId(String cartId);
    
    void deleteByUserId(String user);
}
