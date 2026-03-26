package com.sr.app.repo;

import org.springframework.data.jpa.repository.JpaRepository;

import com.sr.app.entity.Banners;

public interface BannerRepo extends JpaRepository<Banners, Long> {
	

}
