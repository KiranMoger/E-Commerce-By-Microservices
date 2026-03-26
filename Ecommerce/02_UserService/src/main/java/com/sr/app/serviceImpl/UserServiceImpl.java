package com.sr.app.serviceImpl;

import java.security.SecureRandom;
import java.util.Optional;
import java.util.UUID;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.sr.app.constants.UserRole;
import com.sr.app.dto.UserDto;
import com.sr.app.entity.User;
import com.sr.app.exception.UserException;
import com.sr.app.mapper.UserMapper;
import com.sr.app.repo.UserRepo;
import com.sr.app.request.CreateUserRequest;
import com.sr.app.service.IUserService;
import com.sr.app.utils.IdGenerator;


@Service
public class UserServiceImpl implements IUserService {

	@Autowired
	private UserRepo userRepo;


	@Autowired
	private UserMapper userMapper;

	@Override
	public UserDto createUser(CreateUserRequest request) {

		if (userRepo.findByEmail(request.getEmail()).isPresent()) {
			throw new UserException("Email Aready Exists", HttpStatus.CONFLICT);
		}

		User newUser = new User();
		newUser.setEmail(request.getEmail());
		newUser.setMobile(request.getMobile());
		newUser.setName(request.getName());
		newUser.setPassword(request.getPassword());
		newUser.setAddress(request.getAddress());
		try {
			newUser.setRole(UserRole.valueOf(request.getRole()));
		} catch (Exception e) {
			throw new UserException("Invalid Role", HttpStatus.BAD_REQUEST);
		}

		newUser.setUserId(IdGenerator.getRandomId());

		newUser = userRepo.save(newUser);

		return userMapper.toDto(newUser);
	}

	@Override
	public UserDto findByUserId(String userId) {

		Optional<User> userOptional = userRepo.findByUserId(userId);

		if (userOptional.isEmpty()) {
			throw new UserException("User Not Found", HttpStatus.NOT_FOUND);
		}

		return userMapper.toDto(userOptional.get());
	}

	@Override
	public UserDto findByEmail(String email) {
		Optional<User> userOptional = userRepo.findByEmail(email);

		if (userOptional.isEmpty()) {
			throw new UserException("User Not Found", HttpStatus.NOT_FOUND);
		}

		return userMapper.toDto(userOptional.get());
	}

	@Override
	public Page<UserDto> findByText(String searchText,Integer page,Integer limit) {
		
		Pageable pageable = PageRequest.of(page, limit);
		return userRepo.searchByText(searchText, pageable).map(user->userMapper.toDto(user));
	}

	@Override
	public Page<UserDto> findByRoleAndText(UserRole role, String text, Integer page, Integer limit) {
		// TODO Auto-generated method stub
		Pageable pageable = PageRequest.of(page, limit);
		return userRepo.findByRoleAndText(role, text, pageable).map(user->userMapper.toDto(user));
	}

	@Override
	public void blockUser(String userId) {
		// TODO Auto-generated method stub
		
		User user = userRepo.findByUserId(userId).orElse(null);
		if(user ==null)
		{
			throw new UserException("User Not Found", HttpStatus.NOT_FOUND);
		}
		user.setIsActive(false);
		userRepo.save(user);		
		
	}

	@Override
	public void unBlockUser(String userId) {
		// TODO Auto-generated method stub
		User user = userRepo.findByUserId(userId).orElse(null);
		if(user ==null)
		{
			throw new UserException("User Not Found", HttpStatus.NOT_FOUND);
		}
		user.setIsActive(true);
		userRepo.save(user);
		
	}

}
