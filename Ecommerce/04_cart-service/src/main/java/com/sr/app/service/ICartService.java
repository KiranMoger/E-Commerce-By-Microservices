package com.sr.app.service;

import java.util.List;

import com.sr.app.dto.CartDto;
import com.sr.app.entity.Cart;

public interface ICartService {

	public CartDto add(String userId,String productId);
	public void delete(String cartId);
	public void deleteByUserId(String userId);
	public List<CartDto> findByUser(String userId);
	
}
