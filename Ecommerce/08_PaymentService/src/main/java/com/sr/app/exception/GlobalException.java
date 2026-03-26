package com.sr.app.exception;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalException {

	@ExceptionHandler(PaymentException.class)
    public ResponseEntity<Map<String, Object>> handleException(PaymentException exception) {
        Map<String,Object> errorResponse = new HashMap<>();
        errorResponse.put("status", "failure");
        errorResponse.put("type","Cart Exception");
        errorResponse.put("error", exception.getMessage());
        errorResponse.put("localTime", LocalDateTime.now());
        errorResponse.put("status",exception.getHttpStatus().toString());
        return new ResponseEntity<Map<String,Object>>(errorResponse, exception.getHttpStatus());
    }
	
}
