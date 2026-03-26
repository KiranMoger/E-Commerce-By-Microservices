package com.sr.app.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Entity
@Data
public class Coupon {

    @Id
    private String couponId;

    @Column(nullable = false, unique = true)
    private String code;

    private double discountAmount; // or BigDecimal

    private LocalDate expiryDate;

    private boolean isActive;

    private Integer usagePerUser;
    
    // Track usages
    @OneToMany(mappedBy = "coupon", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CouponUsage> usages;
}

