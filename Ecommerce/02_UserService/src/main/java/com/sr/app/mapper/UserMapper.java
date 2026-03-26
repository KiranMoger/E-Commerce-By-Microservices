package com.sr.app.mapper;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.sr.app.dto.UserDto;
import com.sr.app.entity.User;


@Component
public class UserMapper {

	@Autowired
	public ModelMapper modelMapper;
	
	public UserDto toDto(User user)
	{
		return modelMapper.map(user, UserDto.class);
	}
	
	public User toEntity(UserDto userDto)
	{
		return modelMapper.map(userDto, User.class);
	}
	
}
