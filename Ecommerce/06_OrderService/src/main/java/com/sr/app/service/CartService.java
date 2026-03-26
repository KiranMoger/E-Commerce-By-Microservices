package com.sr.app.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.sr.app.dto.CartDto;
import com.sr.app.feign.CartFeign;
import com.sr.app.response.ApiResponse;

import feign.FeignException;

@Service
public class CartService {

	@Autowired
	private CartFeign cartFeign;

	public List<CartDto> userCart(String userId) {

		try {
			ApiResponse<List<CartDto>> response = cartFeign.findCartItemsByUser(userId);
			return response.getData();
		} catch (FeignException e) {
			// TODO: handle exception
			e.printStackTrace();
		}
		return null;
	}
	
	public boolean  deleteUserCartItemds(String userId)
	{
		try {
			cartFeign.deleteUserCartItems(userId);
			return true;
		} catch (FeignException e) {
			// TODO: handle exception
			e.printStackTrace();
		}
		return false;
	}

}
