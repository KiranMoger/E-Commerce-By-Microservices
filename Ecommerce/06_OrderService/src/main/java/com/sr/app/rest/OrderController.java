package com.sr.app.rest;

import java.net.http.HttpClient;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.sr.app.dto.OrderDto;
import com.sr.app.dto.OrderitemDto;
import com.sr.app.request.CODOrderRequest;
import com.sr.app.request.PaymentOrderRequest;
import com.sr.app.response.ApiResponse;
import com.sr.app.service.IOrderService;

@RestController
@RequestMapping("/api/order")
public class OrderController {
	
	
	@Autowired
	private IOrderService orderService;
	
	@PostMapping("/secure/payment")
	public ResponseEntity<?> createOrderByPayment(
			@RequestHeader("X-User-Id") String userId, 
			@RequestBody PaymentOrderRequest request)
	{
		
		OrderDto orderDto = orderService.create(userId, request);
		return ResponseEntity.ok(new ApiResponse<>("success","Order Created Successfully",null));
		
	}
	
	
	@PostMapping("/secure/cod")
	public ResponseEntity<?> createOrderByCOD(
			@RequestHeader("X-User-Id") String userId, 
			@RequestBody CODOrderRequest request)
	{
		
		OrderDto orderDto = orderService.create(userId, request);
		return ResponseEntity.ok(new ApiResponse<>("success","Order Created Successfully",null));
		
	}
	
	
	@GetMapping("/secure/{id}")
	public ResponseEntity<?> getOrder(@PathVariable String id)
	{
		return ResponseEntity.ok(new ApiResponse<>("succcess","Order Data",orderService.findById(id)));
	}
	
	
	@GetMapping("/secure/by/user")
	public ResponseEntity<?> getOrderByUser(
			@RequestHeader("X-User-Id") String userId,
			@RequestParam(required = false ,defaultValue = "0") Integer page,
			@RequestParam(required = false ,defaultValue = "12") Integer limit
			)
	{
		Page<OrderDto> orderPage = orderService.getByUser(userId, page, limit);
		
		return ResponseEntity.ok(new ApiResponse<>("success","Order data",orderPage));
	}
	
	
	@GetMapping("/secure/by/shop")
	public ResponseEntity<?> getOrderByShop(
			@RequestHeader("X-User-Id") String userId,
			@RequestParam(required = false ,defaultValue = "0") Integer page,
			@RequestParam(required = false ,defaultValue = "12") Integer limit,
			@RequestParam(required = false) String status
			)
	{
		Page<OrderDto> orderPage = orderService.getByShop(userId, status, page, limit);
		
		return ResponseEntity.ok(new ApiResponse<>("success","Order data",orderPage));
	}
	
	
	@PutMapping("/secure/item/{id}/reviewed")
	public ResponseEntity<?> reviewOrderItem(@PathVariable Long id)
	{
		orderService.reviewOrderItem(id);
		return ResponseEntity.ok(new ApiResponse<>("success","Order Item Reviewed Successdfully", null));
	}
	
	@GetMapping("/secure/item/{id}")
	public ResponseEntity<?> getOrderItem(@PathVariable Long id)
	{
		OrderitemDto orderitemDto = orderService.findOrderItem(id);
		return ResponseEntity.ok(new ApiResponse<>("success","Order Item Id",orderitemDto));
	}
	
	
	@PatchMapping("/secure/{orderId}/status/{newStatus}")
	public ResponseEntity<?> updateOrderStatus(@PathVariable String orderId,@PathVariable String newStatus)
	{
		orderService.updateOrderStatus(orderId, newStatus);
		return ResponseEntity.ok(new ApiResponse<>("success","Order Status Updarted Successfully",null));
	}
	
	
	@GetMapping("/secure/shop/status")
	public ResponseEntity<?> stats(@RequestHeader("X-User-Id") String userId)
	{
		Map<String, Object> stats = orderService.getDashboardStats(userId);
		return ResponseEntity.ok( new ApiResponse<>("seuccess","Stats Data",stats));
	}
	
	
	
	
	

}
