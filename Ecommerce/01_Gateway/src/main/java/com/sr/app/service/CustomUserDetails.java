package com.sr.app.service;

import java.util.Collection;
import java.util.List;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import com.sr.app.dto.UserDto;

public class CustomUserDetails implements UserDetails {
	
	/**
	 * 
	 */
	private static final long serialVersionUID = 1L;
	private UserDto userDto;
	
	public CustomUserDetails(UserDto userDto)
	{
		userDto = this.userDto;
	}
	
	
	@Override
	public Collection<? extends GrantedAuthority> getAuthorities() {
		// TODO Auto-generated method stub
		if(userDto !=null)
		{
			System.out.println(userDto.getRole());
			String role = "ROLE_"+userDto.getRole();
			return List.of(new SimpleGrantedAuthority(role));	
		}
		
		return null;
	}
	
	
	public UserDto getUser()
	{
		return this.userDto;
	}

	@Override
	public String getPassword() {
		// TODO Auto-generated method stub
		return null;
	}

	@Override
	public String getUsername() {
		// TODO Auto-generated method stub
		return null;
	}

}
