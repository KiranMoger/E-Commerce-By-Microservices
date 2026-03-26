package com.sr.app.entity;

import java.time.LocalDateTime;
import java.util.List;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.validation.constraints.Size;
import jakarta.persistence.EntityListeners;

import lombok.Data;

@Data
@Entity
@EntityListeners(AuditingEntityListener.class)
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String productId;

    @Column(nullable = false)
    private String name;

    @Size(max = 100000)
    private String description;

    private Double cost;

    private Long stocks;

    private String mainImgUrl;
    
    private String imgId;

    @ElementCollection
    @CollectionTable(name = "product_other_imgs", joinColumns = @JoinColumn(name = "product_id"))
    @Column(name = "img_url")
    private List<String> otherImgs;
    
    @ElementCollection
    @CollectionTable(name = "product_hashtags", joinColumns = @JoinColumn(name = "product_id"))
    @Column(name = "hastags")
    private List<String> hashTags;

    @ManyToMany
    @JoinTable(
        name = "product_category",
        joinColumns = @JoinColumn(name = "product_id"),
        inverseJoinColumns = @JoinColumn(name = "category_id")
    )
    private List<Category> categories;

    @Column(nullable = false)
    private String status; // e.g., "AVAILABLE", "OUT_OF_STOCK"
    
    
    private String ownerId;
    
    private Double rating =0.0;
    
    private Long reviewCount=0l;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
