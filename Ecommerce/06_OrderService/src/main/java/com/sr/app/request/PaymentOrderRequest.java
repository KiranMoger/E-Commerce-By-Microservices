package com.sr.app.request;

import lombok.Data;
import java.util.List;

@Data
public class PaymentOrderRequest {
    private List<Item> items;
    private String paymentId;
    private Shipping shipping;
    private double subtotal;
    private double tax;
    private double total;
    private String userId;    	      
    private String couponId;

    @Data
    public static class Item {
        private int quantity;
        private String cartId;
    }

    @Data
    public static class Shipping {
        private String name;
        private String mobile;
        private String address;
        private String city;
        private String state;
        private String zip; // optional
        private double cost; // shipping cost
    }
}
