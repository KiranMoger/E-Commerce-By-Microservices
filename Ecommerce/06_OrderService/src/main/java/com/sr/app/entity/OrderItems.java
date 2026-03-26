package com.sr.app.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Data;

@Entity
@Data
public class OrderItems {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	
	private String productId;
	
	private String shopId;
	
	@ManyToOne
	@JoinColumn(name = "order_id")
	private Orders order;
	
	private Integer quantity;
	
	private Double price;
	
	private boolean reviewed=false;
}
