package com.sr.app.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.sr.app.dto.UserDto;
import com.sr.app.feign.UserClient;
import com.sr.app.response.ApiResponse;



@Service
public class UserService {


	@Autowired
	private UserClient userClient;
	
	
	public UserDto findById(String userId)
	{
		
		ApiResponse<UserDto> response = null;
		
		try {
			response  = userClient.findByUserId(userId);
		} catch (Exception e) {
			return null;
		}
		
		return response.getData();
	}
	
}
