package com.sr.app.service;


import java.util.Map;

import org.springframework.data.domain.Page;

import com.sr.app.dto.OrderDto;
import com.sr.app.dto.OrderitemDto;
import com.sr.app.request.CODOrderRequest;
import com.sr.app.request.PaymentOrderRequest;

public interface IOrderService {
	public OrderDto create(String userId,PaymentOrderRequest request);
	public OrderDto create(String userId,CODOrderRequest request);
	public Page<OrderDto> getByUser(String userId ,Integer page,Integer limit);
	public Page<OrderDto> getByShop(String shopId,String status,Integer page,Integer limit);
	public void updateOrderStatus(String orderId,String newStatus);
	public Map<String, Object> getStatsByShop(String shopId);
	public Map<String, Object> getDashboardStats(String shopId);
	public OrderDto findById(String id);
	
	public void reviewOrderItem(Long id);
	
	public OrderitemDto findOrderItem(Long id);
}
