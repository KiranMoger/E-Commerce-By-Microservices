package com.sr.app.mapper;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.sr.app.dto.CartDto;
import com.sr.app.entity.Cart;
import com.sr.app.service.ProductService;
import com.sr.app.service.UserService;

@Component
public class CartMapper {

	@Autowired
	private ModelMapper modelMapper;
	
	@Autowired
	private ProductService productService;
	
	@Autowired
	private UserService userService;
	
	public CartDto toDto(Cart cart)
	{
		CartDto cartDto= modelMapper.map(cart, CartDto.class);
		cartDto.setUser(userService.findById(cart.getUserId()));
		cartDto.setProduct(productService.findByProductId(cart.getProductId()));
		return cartDto;
	}
	
	public Cart toEntity(CartDto cartDto)
	{
		return modelMapper.map(cartDto, Cart.class);
	}
	
}
