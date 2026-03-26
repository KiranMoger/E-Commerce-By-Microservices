package com.sr.app.mapper;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.sr.app.dto.OrderDto;
import com.sr.app.dto.OrderitemDto;
import com.sr.app.entity.OrderItems;
import com.sr.app.entity.Orders;
import com.sr.app.service.ProductService;

@Component
public class OrderMapper {

	
	@Autowired
	private ModelMapper modelMapper;
	
	@Autowired
	private ProductService productService;
	
	public OrderDto toDto(Orders orders)
	{
		OrderDto orderDto = modelMapper.map(orders, OrderDto.class);
		
		orderDto.getOrderItems().forEach(oi->{
			oi.setProduct(productService.findByProductId(oi.getProductId()));
		});
		
		return orderDto;
	}
	
	public OrderitemDto toDto(OrderItems orderItems)
	{
		OrderitemDto orderitemDto = modelMapper.map(orderItems, OrderitemDto.class);
		orderitemDto.setProduct(productService.findByProductId(orderitemDto.getProductId()));
		return orderitemDto;
	}
	
}
