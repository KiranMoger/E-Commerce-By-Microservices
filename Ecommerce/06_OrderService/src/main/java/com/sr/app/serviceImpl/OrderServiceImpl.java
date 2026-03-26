package com.sr.app.serviceImpl;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.sr.app.dto.CartDto;
import com.sr.app.dto.OrderDto;
import com.sr.app.dto.OrderitemDto;
import com.sr.app.dto.ProductDto;
import com.sr.app.entity.OrderItems;
import com.sr.app.entity.Orders;
import com.sr.app.entity.ShippingDetails;
import com.sr.app.exception.OrderException;
import com.sr.app.feign.CouponClient;
import com.sr.app.kafka.NotificationService;
import com.sr.app.mapper.OrderMapper;
import com.sr.app.repos.OrderItemRespo;
import com.sr.app.repos.OrderRepo;
import com.sr.app.repos.ShippingRepo;
import com.sr.app.request.CODOrderRequest;
import com.sr.app.request.NotificationRequest;
import com.sr.app.request.PaymentOrderRequest;
import com.sr.app.service.CartService;
import com.sr.app.service.IOrderService;
import com.sr.app.service.ProductService;
import com.sr.app.utils.IdGenerator;

import feign.FeignException;

@Service
public class OrderServiceImpl implements IOrderService {

	@Autowired
	private OrderRepo orderRepo;

	@Autowired
	private ShippingRepo shippingRepo;

	@Autowired
	private OrderItemRespo orderItemRespo;

	@Autowired
	private CartService cartService;

	@Autowired
	private OrderMapper orderMapper;

	@Autowired
	private CouponClient couponClient;
	
	
	@Autowired
	private ProductService productService;
	
	
	@Autowired
	private NotificationService notificationService;

	@Override
	public OrderDto create(String userId, PaymentOrderRequest request) {

		List<CartDto> cartDtos = cartService.userCart(userId);

		if (cartDtos == null) {
			throw new OrderException("Failed to fetch cart details", HttpStatus.BAD_REQUEST);
		}

		if (cartDtos.isEmpty()) {
			throw new OrderException("Your Cart is Empty", HttpStatus.BAD_REQUEST);
		}

		Orders order = new Orders();
		order.setOrderId(IdGenerator.getRandomId());
		order.setPaymentMethod("STRIPE");
		order.setStatus("PENDING");
		order.setTotalAmount(request.getTotal());
		order.setUserId(userId);
		order.setPaymentId(request.getPaymentId());
		if (request.getCouponId() != null) {

			try {
				couponClient.applyCoupon(userId, request.getCouponId());
				order.setCouponId(request.getCouponId());

			} catch (FeignException e) {
				// TODO: handle exception
				e.printStackTrace();
			}
		}

		ShippingDetails shippingDetails = new ShippingDetails();
		shippingDetails.setAddress(request.getShipping().getAddress());
		shippingDetails.setCity(request.getShipping().getCity());
		shippingDetails.setCost(request.getShipping().getCost());
		shippingDetails.setMobile(request.getShipping().getMobile());
		shippingDetails.setName(request.getShipping().getName());
		shippingDetails.setState(request.getShipping().getState());
		shippingDetails.setZip(request.getShipping().getZip());

		shippingRepo.save(shippingDetails);
		order.setShippingDetails(shippingDetails);

		orderRepo.save(order);

		List<OrderItems> orderItems = new ArrayList<>();
		for (CartDto cartDto : cartDtos) {
			OrderItems orderItem = new OrderItems();
			orderItem.setOrder(order);
			orderItem.setPrice(cartDto.getProduct().getCost());
			orderItem.setProductId(cartDto.getProductId());
			orderItem.setShopId(cartDto.getProduct().getOwnerId());
			
			if(!cartDto.getProduct().getStatus().equals("AVAILABLE"))
			{
				throw  new OrderException("Product is "+cartDto.getProduct().getStatus(), HttpStatus.BAD_REQUEST);
			}
			
			

			// Safely get quantity from request
			request.getItems().stream().filter(i -> i.getCartId().equals(cartDto.getCartId())).findFirst()
					.ifPresent(item -> orderItem.setQuantity(item.getQuantity()));

			if(cartDto.getProduct().getStocks() <orderItem.getQuantity() )
			{
				throw new OrderException("Only "+cartDto.getProduct().getStocks()+" is available", HttpStatus.BAD_REQUEST);
			}
			
			
			orderItemRespo.save(orderItem);

			orderItems.add(orderItem);
			productService.decrementStock(cartDto.getProductId(),orderItem.getQuantity());
			
		}

		// Attach order items to order
		order.setOrderItems(orderItems);
		
		

		// Save order with items (ensure cascade ALL in entity)

		boolean success = cartService.deleteUserCartItemds(userId);
		if (!success) {
			throw new OrderException("Failed to place Order", HttpStatus.BAD_REQUEST);
		}

		// TODO: Convert Orders entity to OrderDto
		return orderMapper.toDto(order);

	}

	@Override
	public OrderDto create(String userId, CODOrderRequest request) {
		List<CartDto> cartDtos = cartService.userCart(userId);

		if (cartDtos == null) {
			throw new OrderException("Failed to fetch cart details", HttpStatus.BAD_REQUEST);
		}

		if (cartDtos.isEmpty()) {
			throw new OrderException("Your Cart is Empty", HttpStatus.BAD_REQUEST);
		}

		Orders order = new Orders();
		order.setOrderId(IdGenerator.getRandomId());
		order.setPaymentMethod("COD");
		order.setStatus("PENDING");
		order.setTotalAmount(request.getTotal());
		order.setUserId(userId);

		if (request.getCouponId() != null) {

			try {
				couponClient.applyCoupon(userId, request.getCouponId());
				order.setCouponId(request.getCouponId());

			} catch (FeignException e) {
				// TODO: handle exception
				e.printStackTrace();
			}
		}

		ShippingDetails shippingDetails = new ShippingDetails();
		shippingDetails.setAddress(request.getShipping().getAddress());
		shippingDetails.setCity(request.getShipping().getCity());
		shippingDetails.setCost(request.getShipping().getCost());
		shippingDetails.setMobile(request.getShipping().getMobile());
		shippingDetails.setName(request.getShipping().getName());
		shippingDetails.setState(request.getShipping().getState());
		shippingDetails.setZip(request.getShipping().getZip());

		order.setDevilveryOTP(IdGenerator.generateOtp());

		shippingRepo.save(shippingDetails);
		order.setShippingDetails(shippingDetails);

		orderRepo.save(order);

		List<OrderItems> orderItems = new ArrayList<>();
		for (CartDto cartDto : cartDtos) {
			OrderItems orderItem = new OrderItems();
			orderItem.setOrder(order);
			orderItem.setPrice(cartDto.getProduct().getCost());
			orderItem.setProductId(cartDto.getProductId());
			orderItem.setShopId(cartDto.getProduct().getOwnerId());

			if(!cartDto.getProduct().getStatus().equals("AVAILABLE"))
			{
				throw  new OrderException("Product is "+cartDto.getProduct().getStatus(), HttpStatus.BAD_REQUEST);
			}
			
			

			// Safely get quantity from request
			request.getItems().stream().filter(i -> i.getCartId().equals(cartDto.getCartId())).findFirst()
					.ifPresent(item -> orderItem.setQuantity(item.getQuantity()));

			if(cartDto.getProduct().getStocks() <orderItem.getQuantity() )
			{
				throw new OrderException("Only "+cartDto.getProduct().getStocks()+" is available", HttpStatus.BAD_REQUEST);
			}
			
			
			orderItemRespo.save(orderItem);

			orderItems.add(orderItem);
			productService.decrementStock(cartDto.getProductId(),orderItem.getQuantity());
		}

		// Attach order items to order
		order.setOrderItems(orderItems);

		// Save order with items (ensure cascade ALL in entity)

		boolean success = cartService.deleteUserCartItemds(userId);
		if (!success) {
			throw new OrderException("Failed to place Order", HttpStatus.BAD_REQUEST);
		}
		
		
		
		
		//FOr notification
		
		NotificationRequest notificationRequest = new NotificationRequest();
		notificationRequest.setTitle("Order Confirmed ✅");
		notificationRequest.setMessage(
		        "Dear Customer,\n\n" +
		        "Your order has been successfully placed! 🎉\n" +
		        "We are preparing your items for dispatch and will update you once your order is shipped.\n\n" +
		        "Thank you for shopping with us.\n" +
		        "Team E-Commerce"
		);
		notificationRequest.setUserId(order.getUserId());
		notificationService.sendNotification(notificationRequest);


		// TODO: Convert Orders entity to OrderDto
		return orderMapper.toDto(order);
	}

	@Override
	public Page<OrderDto> getByUser(String userId, Integer page, Integer limit) {

		Pageable pageable = PageRequest.of(page, limit, Sort.by("createdAt").descending());

		return orderRepo.findByUserIdAndOptionalStatus(userId, null, pageable).map(o -> orderMapper.toDto(o));
	}

	@Override
	public Page<OrderDto> getByShop(String shopId, String status, Integer page, Integer limit) {
		Pageable pageable = PageRequest.of(page, limit, Sort.by("createdAt").descending());
		return orderRepo.findAllByShopIdAndStatus(shopId, status, pageable).map(o -> orderMapper.toDto(o));
	}

	@Override
	public void updateOrderStatus(String orderId, String newStatus) {

		Orders order = orderRepo.findById(orderId).orElse(null);
		if (order == null) {
			throw new OrderException("Order Not Found", HttpStatus.NOT_FOUND);
		}

		order.setStatus(newStatus.toUpperCase());
		orderRepo.save(order);

	}

	@Override
	public Map<String, Object> getStatsByShop(String shopId) {
		Map<String, Object> stats = new HashMap<>();

		if (shopId != null) {
			// Get stats for specific shop
			stats.put("totalOrders", orderRepo.countByShopId(shopId));
			stats.put("totalRevenue", orderRepo.getTotalRevenueByShopId(shopId));
			stats.put("pendingOrders", orderRepo.countByShopIdAndStatus(shopId, "PENDING"));
			stats.put("preparingOrders", orderRepo.countByShopIdAndStatus(shopId, "PREPARING"));
			stats.put("deliveredOrders", orderRepo.countByShopIdAndStatus(shopId, "DELIVERED"));
			stats.put("cancelledOrders", orderRepo.countByShopIdAndStatus(shopId, "CANCELLED"));
			stats.put("thisMonthRevenue", orderRepo.getThisMonthRevenueByShopId(shopId));
		} else {
			// Get stats for all shops (admin view)
			stats.put("totalOrders", orderRepo.count());
			stats.put("totalRevenue", orderRepo.getTotalRevenue());
			stats.put("pendingOrders", orderRepo.countByStatus("PENDING"));
			stats.put("preparingOrders", orderRepo.countByStatus("PREPARING"));
			stats.put("deliveredOrders", orderRepo.countByStatus("DELIVERED"));
			stats.put("cancelledOrders", orderRepo.countByStatus("CANCELLED"));
			stats.put("thisMonthRevenue", orderRepo.getThisMonthRevenue());
		}

		return stats;
	}

	@Override
	public Map<String, Object> getDashboardStats(String shopId) {
		Map<String, Object> dashboardStats = new HashMap<>();

		// Get basic stats
		Map<String, Object> basicStats = getStatsByShop(shopId);
		dashboardStats.putAll(basicStats);

		// Get recent orders
		Pageable recentOrdersPage = PageRequest.of(0, 5, Sort.by("createdAt").descending());
		Page<Orders> recentOrders;

		if (shopId != null) {
			recentOrders = orderRepo.findAllByShopIdAndStatus(shopId, null, recentOrdersPage);
		} else {
			recentOrders = orderRepo.findAll(recentOrdersPage);
		}

		dashboardStats.put("recentOrders",
				recentOrders.getContent().stream().map(orderMapper::toDto).collect(Collectors.toList()));

		// Get top products (if shop specific)
		if (shopId != null) {
			List<Object[]> topProducts = orderItemRespo.findTopProductsByShopId(shopId);
			dashboardStats.put("topProducts", topProducts.stream().map(arr -> {
				Map<String, Object> productStats = new HashMap<>();
				productStats.put("productId", arr[0]);
				productStats.put("totalSales", arr[1]);
				productStats.put("totalRevenue", arr[2]);
				return productStats;
			}).collect(Collectors.toList()));
		}

		return dashboardStats;

	}

	@Override
	public OrderDto findById(String id) {

		Orders order = orderRepo.findById(id).orElse(null);

		if (order == null) {
			throw new OrderException("Order Not Found", HttpStatus.NOT_FOUND);
		}

		return orderMapper.toDto(order);

	}

	@Override
	public void reviewOrderItem(Long id) {

		OrderItems orderItems = orderItemRespo.findById(id).orElse(null);

		if (orderItems == null) {
			throw new OrderException("Order Item Not Found", HttpStatus.NOT_FOUND);
		}

		orderItems.setReviewed(true);

		orderItemRespo.save(orderItems);

	}

	@Override
	public OrderitemDto findOrderItem(Long id) {

		OrderItems orderItems = orderItemRespo.findById(id).orElse(null);

		if (orderItems == null) {
			throw new OrderException("Order Item Not Found", HttpStatus.NOT_FOUND);
		}

		return orderMapper.toDto(orderItems);
	}

}
