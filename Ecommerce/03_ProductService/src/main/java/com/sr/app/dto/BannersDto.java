package com.sr.app.dto;

import java.time.LocalDateTime;

import lombok.Data;
import lombok.RequiredArgsConstructor;

@Data
@RequiredArgsConstructor
public class BannersDto {

	private Long id;
	private String title;
    private String imageUrl;
    private String subTitle;
    private String description;
    private String buttonName; // New field for button text
    private String openLink;
    private LocalDateTime createdAt;
}
