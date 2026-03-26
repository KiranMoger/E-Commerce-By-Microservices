package com.sr.app.dto;

import java.time.LocalDateTime;
import java.util.List;

import lombok.Data;

@Data
public class ProductDto {
	
	private Long id;
    private String productId;
    private String name;
    private String description;
    private Double cost;
    private Long stocks;
    private String mainImgUrl;
    private List<String> otherImgs;
    private List<String> hashTags;
    private List<CategoryDto> categories;
    private UserDto owner;
    private String status;
    private String ownerId;
    private Double rating;
    private Long reviewCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

}
