package com.sr.app.rest;

import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.sr.app.exception.AuthException;
import com.sr.app.request.CreateUserRequest;
import com.sr.app.request.SigninRequest;
import com.sr.app.response.ApiResponse;
import com.sr.app.service.UserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

	@Autowired
	private UserService userService;
	
	
	@PostMapping("/seller/signup")
	public ResponseEntity<?> createSeller(
			@Valid @RequestBody CreateUserRequest request,
			BindingResult bindingResult)
	{
		if(bindingResult.hasErrors())
		{
			throw new AuthException("Invalid Inputs", HttpStatus.BAD_REQUEST);
		}
		
		userService.createSeller(request);
		
		return ResponseEntity.ok(new ApiResponse<>("success","Seller Account Created Successfully",null));
		
	}
	
	
	@PostMapping("/customer/signup")
	public ResponseEntity<?> createCustomer(
			@Valid @RequestBody CreateUserRequest request,
			BindingResult bindingResult)
	{
		if(bindingResult.hasErrors())
		{
			throw new AuthException("Invalid Inputs", HttpStatus.BAD_REQUEST);
		}
		request.setAddress("Dummy Address"); // dummy address
		request.setMobile("999999999"); //dummy number
		userService.createCustomer(request);
		return ResponseEntity.ok(new ApiResponse<>("success","Customer Account Created Successfully",null));
	}
	
	
	@PostMapping("/signin")
	public ResponseEntity<?> sellerLogin(@Valid @RequestBody SigninRequest request,BindingResult bindingResult)
	{
		if(bindingResult.hasErrors())
		{
			throw new AuthException("Invalid Input", HttpStatus.BAD_REQUEST);
		}
		
	 Map<String, String> response = userService.login(request);
	 
	
	 return ResponseEntity.ok(new ApiResponse<>("success","Login Success", response));
	 
	}
	
	@GetMapping("/hello")
	public String hellor()
	{
		return "Helloo";
	}

	
}
