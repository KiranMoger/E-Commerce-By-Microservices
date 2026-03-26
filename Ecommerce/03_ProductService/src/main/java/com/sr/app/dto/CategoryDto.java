package com.sr.app.dto;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class CategoryDto {
	
	private Long id;
    private String categoryId;
    private String name;
    private String imgUrl;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

}
