package com.sr.app.request;

import java.util.Map;
import lombok.Data;

@Data
public class PaymentRequest {
    private Long amount;       // in smallest currency unit (e.g. paise/cents)
    private String currency;   // e.g. "inr" or "usd"
    private Map<String, String> metadata;
}
