package com.sr.app.rest;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.sr.app.constants.UserRole;
import com.sr.app.dto.UserDto;
import com.sr.app.exception.UserException;
import com.sr.app.request.CreateUserRequest;
import com.sr.app.response.ApiResponse;
import com.sr.app.service.IUserService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/user")
public class UserController {

	@Autowired
	private IUserService userService;
	
	
	@PostMapping("/secure/create")
	public ResponseEntity<?> createUser(@RequestBody @Valid CreateUserRequest request,BindingResult bindingResult)
	{
		if(bindingResult.hasErrors())
		{
			throw new UserException("Invalid Input", HttpStatus.BAD_REQUEST);
		}
		
		userService.createUser(request);
		
		return ResponseEntity.ok(new ApiResponse<>("success","User Registered Successfully",null));
		
	}
	
	
	@GetMapping("/secure/userId/{id}")
	public ResponseEntity<?> getByUserId(@PathVariable String id)
	{
		UserDto userDto = userService.findByUserId(id);
		
		return ResponseEntity.ok(new ApiResponse<>("success","User Data",userDto));
		
	}
	
	@GetMapping("/secure/email/{email}")
	public ResponseEntity<?> getByUserEmail(@PathVariable String email)
	{
		UserDto userDto = userService.findByEmail(email);
		
		return ResponseEntity.ok(new ApiResponse<>("success","User Data",userDto));
		
	}
		
	
	
	@GetMapping("/secure/")
	public ResponseEntity<?> getUsers(
			@RequestParam(required = false,defaultValue = "0") Integer page,
			@RequestParam(required = false, defaultValue = "10") Integer limit,
			@RequestParam(required = false) String q
			)
	{
		
		Page<UserDto> userDtos = userService.findByText(q, page, limit);
		
		return ResponseEntity.ok(new ApiResponse<>("success","User Data",userDtos));
		
	}
	
	
	@GetMapping("/secure/seller")
	public ResponseEntity<?> getSellers(
			@RequestParam(required = false,defaultValue = "0") Integer page,
			@RequestParam(required = false, defaultValue = "10") Integer limit,
			@RequestParam(required = false) String q
			)
	{
		
		Page<UserDto> userDtos = userService.findByRoleAndText(UserRole.SELLER, q, page, limit);
		
		return ResponseEntity.ok(new ApiResponse<>("success","Seller Data",userDtos));
		
	}
	
	@GetMapping("/secure/customer")
	public ResponseEntity<?> getCustomer(
			@RequestParam(required = false,defaultValue = "0") Integer page,
			@RequestParam(required = false, defaultValue = "10") Integer limit,
			@RequestParam(required = false) String q
			)
	{
		
		Page<UserDto> userDtos = userService.findByRoleAndText(UserRole.CUSTOMER, q, page, limit);
		
		return ResponseEntity.ok(new ApiResponse<>("success","Customer Data",userDtos));
		
	}
	
	
	@PutMapping("/secure/block/{id}")
	public ResponseEntity<?> blockUser(@PathVariable String id,@RequestHeader("X-User-Role") String role)
	{
		System.out.println(role);
		if(!"ADMIN".equalsIgnoreCase(role))
		{
			throw new UserException("Access Denied", HttpStatus.UNAUTHORIZED);
		}
		
		userService.blockUser(id);
		return ResponseEntity.ok(new ApiResponse<>("success","User Blocked Sccessfully",null));
	}
	
	@PutMapping("/secure/unblock/{id}")
	public ResponseEntity<?> unBlockUser(@PathVariable String id,@RequestHeader("X-User-Role") String role)
	{
		if(!"ADMIN".equalsIgnoreCase(role))
		{
			throw new UserException("Access Denied", HttpStatus.UNAUTHORIZED);
		}
		
		userService.unBlockUser(id);
		return ResponseEntity.ok(new ApiResponse<>("success","User UnBlocked Sccessfully",null));
	}
	
	
	@GetMapping("/secure/profile")
	public ResponseEntity<?> getProfile(@RequestHeader("X-User-Id") String userId)
	{
		UserDto userDto = userService.findByUserId(userId);
		
		return ResponseEntity.ok(new ApiResponse<>("success","profile Data",userDto));
		
	}
	
	
	
	
}
