package com.sr.app.utils;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

public class IdGenerator {

    public static String getRandomId() {
        String randomStr = UUID.randomUUID().toString().substring(0, 10); // shorter random part
        String timeStamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmssSSS")); // date + time + millis
        
        return randomStr + "-" + timeStamp;
    }
}
