package com.sr.app.repos;

import org.springframework.data.jpa.repository.JpaRepository;

import com.sr.app.entity.ShippingDetails;

public interface ShippingRepo   extends JpaRepository<ShippingDetails, Long>{

}
