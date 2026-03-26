package com.sr.app.dto;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class CouponUsageDto {
	
    private Long id;

    private UserDto user;
    
    private LocalDateTime lastUsed; // track when it was last used


}
