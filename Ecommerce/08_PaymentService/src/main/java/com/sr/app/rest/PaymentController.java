package com.sr.app.rest;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.sr.app.exception.PaymentException;
import com.sr.app.response.ApiResponse;
import com.sr.app.service.StripeService;

@RestController
@RequestMapping("/api/payment")
public class PaymentController {

	
	@Autowired
	private StripeService stripeService;
	
	@PostMapping("/secure/create-payment-intent")
	public ResponseEntity<?> createPaymentIntent(@RequestBody Map<String, Object> request)
	{
		Map<String, Object> response = stripeService.createPaymentIntent(request);
		
		return ResponseEntity.ok(new ApiResponse<>("success","Payment intend created successfully",response));
		
	}
	
	@PostMapping("/secure/confirm-payment")
	public ResponseEntity<?> confirmPayment(@RequestParam String paymentIntentId)
	{
		boolean status= stripeService.confirmPayment(paymentIntentId);
		
		if(!status)
		{
			throw new PaymentException("Payment Failed", HttpStatus.BAD_REQUEST);
		}
		
		return ResponseEntity.ok( new ApiResponse<>("success","Payemnt Successfull",true));
	}
	
}
