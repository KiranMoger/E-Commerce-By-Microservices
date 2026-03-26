package com.sr.app.mapper;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.sr.app.dto.ProductDto;
import com.sr.app.dto.UserDto;
import com.sr.app.entity.Product;
import com.sr.app.feign.UserClient;

import feign.FeignException;

@Component
public class ProductMapper {

	@Autowired
	private ModelMapper modelMapper;

	@Autowired
	private UserClient userClient;

	public ProductDto toDto(Product product) {
		ProductDto productDto = modelMapper.map(product, ProductDto.class);

		try {
			UserDto userDto = userClient.findByUserId(product.getOwnerId()).getData();
			productDto.setOwner(userDto);
		} catch (FeignException e) {
			// TODO: handle exception
			productDto.setOwner(null);
		}
		return productDto;
	}

	public Product toEntity(ProductDto productDto) {
		return modelMapper.map(productDto, Product.class);
	}
}
