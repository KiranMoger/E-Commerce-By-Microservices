package com.sr.app.service;

import com.sr.app.exception.PaymentException;
import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.stripe.net.RequestOptions;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
public class StripeService {

	private String stripeSecretKey = "sk_test_51S8yIJ5tL0xX6PVv7NmeadH1QIkMJOugkshqlKxk7FtVtQMeIAsexdz2qye7dj7RIL3l5qMfZ5fKwXXqF411jIHQ003T7jP7kc";

	public Map<String, Object> createPaymentIntent(Map<String, Object> request) {
		try {
			// Set the secret key
			Stripe.apiKey = stripeSecretKey;

			// Extract request body params
			Long amount = Long.valueOf(request.get("amount").toString()); // in cents
			String currency = request.getOrDefault("currency", "usd").toString();

			// metadata
			Map<String, String> metadata = new HashMap<>();
			if (request.containsKey("metadata")) {
				Object metadataObj = request.get("metadata");
				if (metadataObj instanceof Map<?, ?> metaMap) {
					metaMap.forEach((k, v) -> metadata.put(k.toString(), v.toString()));
				}
			}

			// Build params for PaymentIntent
			Map<String, Object> params = new HashMap<>();
			params.put("amount", amount);
			params.put("currency", currency);
			params.put("description", request.getOrDefault("description", "Order Payment"));
			params.put("metadata", metadata);

			// ✅ Enable automatic payment methods (instead of hardcoding "card")
			Map<String, Object> automaticPaymentMethods = new HashMap<>();
			automaticPaymentMethods.put("enabled", true);
			params.put("automatic_payment_methods", automaticPaymentMethods);

			// Create payment intent
			PaymentIntent intent = PaymentIntent.create(params);

			// Send client secret back
			Map<String, Object> responseData = new HashMap<>();
			responseData.put("clientSecret", intent.getClientSecret());
			responseData.put("id", intent.getId());
			responseData.put("status", intent.getStatus());

			return responseData;

		} catch (StripeException e) {
			e.printStackTrace();
			throw new PaymentException("Payment Failed", HttpStatus.BAD_REQUEST);
		}
	}

	public boolean confirmPayment(String paymentIntentId) {
		try {
			PaymentIntent paymentIntent = PaymentIntent.retrieve(paymentIntentId,
					RequestOptions.builder().setApiKey(stripeSecretKey).build());
			if ("succeeded".equals(paymentIntent.getStatus())) {
				return true;
			}

		} catch (StripeException e) {
			// TODO Auto-generated catch block
			e.printStackTrace();

		}

		return false;

	}
}
