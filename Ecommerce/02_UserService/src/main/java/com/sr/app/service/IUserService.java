package com.sr.app.service;


import org.springframework.data.domain.Page;

import com.sr.app.constants.UserRole;
import com.sr.app.dto.UserDto;
import com.sr.app.request.CreateUserRequest;


public interface IUserService
{
  public UserDto createUser(CreateUserRequest request);
  public UserDto findByUserId(String userId);
  public UserDto findByEmail(String email);
  public Page<UserDto> findByText(String searchText,Integer page,Integer limit);
  public Page<UserDto> findByRoleAndText(UserRole role,String text,Integer page,Integer limit);
  public void blockUser(String userId);
  public void unBlockUser(String userId);
}
