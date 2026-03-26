package com.sr.app.service;

import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.sr.app.constants.UserRoleConstants;
import com.sr.app.dto.UserDto;
import com.sr.app.exception.AuthException;
import com.sr.app.feign.UserClient;
import com.sr.app.request.CreateUserRequest;
import com.sr.app.request.SigninRequest;
import com.sr.app.response.ApiResponse;
import com.sr.app.utils.JwtUtil;

import feign.FeignException;

@Service
public class UserService {

	@Autowired
	private UserClient userClient;

	@Autowired
	private PasswordEncoder passwordEncoder;

	@Autowired
	private JwtUtil jwtUtil;

	public void createSeller(CreateUserRequest request) {
		try {
			request.setRole(UserRoleConstants.SELLER);
			request.setPassword(passwordEncoder.encode(request.getPassword()));
			userClient.createuser(request);
		} catch (FeignException.Conflict e) {
			throw new AuthException("Email Already exists", HttpStatus.CONFLICT);
			// TODO: handle exception
		}

	}
	
	public void createCustomer(CreateUserRequest request)
	{
		try {
		   request.setRole(UserRoleConstants.CUSTOMER);
		   request.setPassword(passwordEncoder.encode(request.getPassword()));
		   userClient.createuser(request);
		} catch (FeignException.Conflict e) {
			// TODO: handle exception
			throw new AuthException("Email Already exists", HttpStatus.CONFLICT);
		}
	}

	public Map<String, String> login(SigninRequest request) {
		ApiResponse<?> response = null;

		try {
			response = userClient.findByUserEmail(request.getEmail());
			UserDto user = (UserDto) response.getData();

			if (!passwordEncoder.matches(request.getPassword(), user.getPassword()))
			{
				throw new AuthException("Invalid Password", HttpStatus.BAD_REQUEST);
			}

			Map<String, Object> claims = new HashMap<>();
			claims.put("role", user.getRole().toUpperCase());
			claims.put("id", user.getUserId());
			claims.put("email", user.getEmail());
			
			Map<String, String> data  = new LinkedHashMap<>();
			data.put("token", jwtUtil.generateToken(user.getEmail(), claims));
			data.put("role", user.getRole().toUpperCase());
			

			return data;
		} catch (FeignException.NotFound e) {
			// TODO: handle exception
			throw new AuthException("User Not Found", HttpStatus.NOT_FOUND);

		}
	}

}
