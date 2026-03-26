package com.sr.app.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartDto {

	private Long id;
    private String cartId;
    private String userId;
    private String productId;
    private ProductDto product;
    private UserDto user;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
