package com.sr.app.request;

import lombok.Data;

@Data
public class CreateBannerRequest {

	private String title;
    private String imageUrl;
    private String subTitle;
    private String description;
    private String buttonName;
    private String openLink;
}
