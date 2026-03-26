package com.sr.app.utils;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Random;
import java.util.UUID;

public class IdGenerator {

    public static String getRandomId() {
        String randomStr = UUID.randomUUID().toString().substring(0, 10); // shorter random part
        String timeStamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmssSSS")); // date + time + millis
        return randomStr + "-" + timeStamp;
    }

    // Generate a 4-digit OTP
    public static String generateOtp() {
        Random random = new Random();
        int otp = 1000 + random.nextInt(9000); // ensures 4 digits (1000–9999)
        return String.valueOf(otp);
    }
}

