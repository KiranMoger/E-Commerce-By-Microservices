package com.sr.app.dto;

import lombok.Data;

@Data
public class ShippingDto {
	
	private Long id;
	private String name;
    private String mobile;
    private String address;
    private String city;
    private String state;
    private String zip;
    private double cost;

}
