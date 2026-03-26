package com.sr.app.repo;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.sr.app.entity.Category;

import java.util.Optional;
import java.util.List;

public interface CategoryRepo extends JpaRepository<Category, Long> {

    Optional<Category> findByCategoryId(String categoryId);

    List<Category> findByIsActiveTrue();

    // findAll() method already provided by JpaRepository, no need to redefine

    @Query("SELECT c FROM Category c WHERE  (:q IS NULL OR   c.name LIKE CONCAT(:q, '%'))")
    Page<Category> findByNameStartingWith(String q, Pageable pageable);
    
    List<Category> findByCategoryIdIn(List<String> categoryIds);
}
