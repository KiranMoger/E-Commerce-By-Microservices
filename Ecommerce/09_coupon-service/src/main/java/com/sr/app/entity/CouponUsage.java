package com.sr.app.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Data
public class CouponUsage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String userId; // or @ManyToOne User entity if you have users


    private LocalDateTime lastUsed; // track when it was last used

    @ManyToOne
    @JoinColumn(name = "coupon_id")
    private Coupon coupon;
}
