package com.sr.app.serviceImpl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sr.app.dto.CartDto;
import com.sr.app.entity.Cart;
import com.sr.app.exception.CartException;
import com.sr.app.mapper.CartMapper;
import com.sr.app.repo.CartRepo;
import com.sr.app.service.ICartService;
import com.sr.app.utils.IdGenerator;

@Service
public class CartServiceImpl implements ICartService {

    @Autowired
    private CartRepo cartRepo;
    
    @Autowired
    private CartMapper cartMapper;
    
	

    @Transactional
	@Override
	public void delete(String cartId) {
		cartRepo.deleteByCartId(cartId);
	}
    
    @Transactional
    @Override
    public void deleteByUserId(String userId) {
    	// TODO Auto-generated method stub
    	cartRepo.deleteByUserId(userId);
    	
    }

	@Override
	public List<CartDto> findByUser(String userId) {
		return cartRepo.findByUserId(userId).stream().map(c->cartMapper.toDto(c)).toList();
	}

	@Override
	public CartDto add(String userId, String productId) {
	
		if(cartRepo.findByProductIdAndUserId(productId, userId).isPresent())
		{
			throw new CartException("Product already exists in your cart", HttpStatus.BAD_REQUEST);
		}
		
		Cart cart = new Cart();
		cart.setCartId(IdGenerator.getRandomId());
		cart.setProductId(productId);
		cart.setUserId(userId);
		cart = cartRepo.save(cart);
		return cartMapper.toDto(cart);
	}

}
