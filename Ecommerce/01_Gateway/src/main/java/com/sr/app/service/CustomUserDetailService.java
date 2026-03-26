package com.sr.app.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.sr.app.dto.UserDto;
import com.sr.app.feign.UserClient;
import com.sr.app.response.ApiResponse;

import feign.FeignException;

@Service
public class CustomUserDetailService implements UserDetailsService {

    @Autowired
    private UserClient userClient;

    // This is required by the interface but can be left unsupported if not used
    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        throw new UnsupportedOperationException("Use loadUser(String userId) instead");
    }

    // Custom method to load user by userId
    public UserDetails loadUser(String userId) throws UsernameNotFoundException {
        try {
            ApiResponse<?> response = userClient.findByUserId(userId);

            // Safe casting assuming API response contains UserDto
            UserDto user = (UserDto) response.getData();

            if (user == null) {
                throw new UsernameNotFoundException("User not found with id: " + userId);
            }
            return new CustomUserDetails(user);

        } catch (FeignException.NotFound e) {
            throw new UsernameNotFoundException("User not found with id: " + userId);
        } catch (FeignException e) {
            throw new UsernameNotFoundException("Error fetching user details: " + e.getMessage());
        }
    }
}
