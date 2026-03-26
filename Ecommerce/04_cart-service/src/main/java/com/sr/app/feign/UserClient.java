package com.sr.app.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.sr.app.dto.UserDto;
import com.sr.app.response.ApiResponse;

@FeignClient(name = "user-service" ,path = "/api/user")
public interface UserClient {

	@GetMapping("/secure/userId/{id}")
	public ApiResponse<UserDto> findByUserId(@PathVariable String id);	
	
}
