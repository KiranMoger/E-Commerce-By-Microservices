package com.sr.app.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.sr.app.dto.UserDto;
import com.sr.app.request.CreateUserRequest;
import com.sr.app.response.ApiResponse;

@FeignClient(name = "user-service" ,path = "/api/user")
public interface UserClient {
	
	@PostMapping("/secure/create")
	ApiResponse<UserDto> createuser(@RequestBody CreateUserRequest request);
	
	@GetMapping("/secure/userId/{id}")
	ApiResponse<UserDto> findByUserId(@PathVariable String id);

}
