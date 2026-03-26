package com.sr.app.dto;

import lombok.Data;

@Data
public class OrderitemDto {

	private Long id;

	private String productId;

	private String shopId;

	private Integer quantity;

	private Double price;
	
	private ProductDto product;
	
	private boolean reviewed;
}
