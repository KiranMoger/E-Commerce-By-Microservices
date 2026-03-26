package com.sr.app.utils;

import java.io.IOException;
import java.util.Collections;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.sr.app.service.CustomUserDetailService;
import com.sr.app.service.CustomUserDetails;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtFilter extends OncePerRequestFilter {

    @Autowired
    private JwtUtils jwtUtil;
    
    @Autowired
    private CustomUserDetailService userDetailService;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        final String authorizationHeader = request.getHeader("Authorization");

        if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
            String jwt = authorizationHeader.substring(7);
            String email = jwtUtil.extractSubject(jwt);
            String role = jwtUtil.extractClaims(jwt).get("role").toString().toUpperCase();
            String userId = jwtUtil.extractClaims(jwt).get("id").toString();
            

            // Create a wrapper to add custom headers
            HttpServletRequest wrappedRequest = new CustomHeaderHttpServletRequestWrapper(
                request, userId, email, role
            );

            if (email != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                CustomUserDetails userDetails = (CustomUserDetails) userDetailService.loadUser(userId);
                
                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                        userDetails,
                        null,
                        userDetails.getAuthorities()
                );
                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                SecurityContextHolder.getContext().setAuthentication(authentication);
            }
            
            // Continue with the wrapped request
            filterChain.doFilter(wrappedRequest, response);
            return;
        }

        filterChain.doFilter(request, response);
    }
    
    // Custom HttpServletRequestWrapper implementation
    private static class CustomHeaderHttpServletRequestWrapper extends jakarta.servlet.http.HttpServletRequestWrapper {
        private final String userId;
        private final String email;
        private final String role;
        
        public CustomHeaderHttpServletRequestWrapper(HttpServletRequest request, String userId, String email, String role) {
            super(request);
            this.userId = userId;
            this.email = email;
            this.role = role;
        }
        
        @Override
        public String getHeader(String name) {
            // Return custom headers for downstream services
            if ("X-User-Id".equalsIgnoreCase(name)) {
                return userId;
            } else if ("X-User-Role".equalsIgnoreCase(name)) {
                return role;
            } else if ("X-User-Email".equalsIgnoreCase(name)) {
                return email;
            }
            return super.getHeader(name);
        }
        
        @Override
        public java.util.Enumeration<String> getHeaderNames() {
            java.util.Enumeration<String> originalHeaderNames = super.getHeaderNames();
            java.util.List<String> headerNames = Collections.list(originalHeaderNames);
            
            // Add our custom headers to the list
            headerNames.add("X-User-Id");
            headerNames.add("X-User-Role");
            headerNames.add("X-User-Email");
            
            return Collections.enumeration(headerNames);
        }
        
        @Override
        public java.util.Enumeration<String> getHeaders(String name) {
            if ("X-User-Id".equalsIgnoreCase(name)) {
                return Collections.enumeration(Collections.singletonList(userId));
            } else if ("X-User-Role".equalsIgnoreCase(name)) {
                return Collections.enumeration(Collections.singletonList(role));
            } else if ("X-User-Email".equalsIgnoreCase(name)) {
                return Collections.enumeration(Collections.singletonList(email));
            }
            return super.getHeaders(name);
        }
    }
}