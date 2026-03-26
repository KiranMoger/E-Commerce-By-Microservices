package com.sr.app.entity;

import java.time.LocalDateTime;
import java.util.List;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import lombok.Data;

@Entity
@Data
public class Orders
{
   @Id	
   private String orderId; 
   
   private String userId;
     
   private Double totalAmount;
   
   private String status;
   
   @OneToMany(mappedBy = "order")
   private List<OrderItems> orderItems;
   
   @OneToOne
   @JoinColumn(name = "shiping_id")
   private ShippingDetails shippingDetails;
   
   private String paymentMethod;  // COD,STRIPE
   
   private String paymentId;
    
   private String devilveryOTP;
   
   private String couponId;
   
   @CreationTimestamp
   private LocalDateTime createdAt;
   
   @UpdateTimestamp
   private LocalDateTime updatedAt;
   
   
}
