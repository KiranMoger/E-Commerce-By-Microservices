package com.sr.app.mapper;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.sr.app.dto.NotificationDto;
import com.sr.app.dto.UserDto;
import com.sr.app.entities.Notification;
import com.sr.app.feign.UserClient;

import feign.FeignException;

@Component
public class NotificationMapper {

	@Autowired
	private ModelMapper modelMapper;
	
	@Autowired
	private UserClient userClient;
	
	public NotificationDto toDto(Notification notification)
	{
		NotificationDto notificationDto = modelMapper.map(notification, NotificationDto.class);
		
		if(notification.getUserId()!=null)
		{
			try {
				UserDto userDto = userClient.findByUserId(notification.getId()).getData();
				notificationDto.setUser(userDto);
			} catch (FeignException e) {
				// TODO: handle exception
				notificationDto.setUser(null);
			}
		}
		
		return notificationDto;
	}
	
}
