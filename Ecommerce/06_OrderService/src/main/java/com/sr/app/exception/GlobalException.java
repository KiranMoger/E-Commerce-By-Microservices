package com.sr.app.exception;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalException {

	@ExceptionHandler(OrderException.class)
    public ResponseEntity<Map<String, Object>> handleException(OrderException exception) {
        Map<String,Object> errorResponse = new HashMap<>();
        errorResponse.put("status", "failure");
        errorResponse.put("type","Order Exception");
        errorResponse.put("error", exception.getMessage());
        errorResponse.put("localTime", LocalDateTime.now());
        errorResponse.put("status",exception.getHttpStatus().toString());
        return new ResponseEntity<Map<String,Object>>(errorResponse, exception.getHttpStatus());
    }
	
}
