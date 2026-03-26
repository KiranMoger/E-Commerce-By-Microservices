package com.sr.app.utils;



import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;

import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

@Component
public class CloudinaryService {

    private final Cloudinary cloudinary;

    public CloudinaryService( ) {
        Map<String, String> config = new HashMap<>();
        config.put("cloud_name","dwnvbobrq");
        config.put("api_key", "442829252656958");
        config.put("api_secret", "uRHE_kStG0GgSiSCJOr2qSUW5eA");
        this.cloudinary = new Cloudinary(config);
    }

    public Map<String, Object> uploadImage(MultipartFile file) {
        try {
            // Only allow image files
            if (!file.getContentType().startsWith("image/")) {
                throw new RuntimeException("Only image files are allowed");
            }
            // "image" is the default, but explicit for clarity
            Map<String, Object> options = ObjectUtils.asMap("resource_type", "image");
            return cloudinary.uploader().upload(file.getBytes(), options);
        } catch (IOException e) {
            e.printStackTrace();
            throw new RuntimeException("Failed to upload image");
        }
    }
    

    public boolean deleteFile(String publicId, String resourceType) {
        try {
            Map<String, Object> options = ObjectUtils.asMap("resource_type", resourceType);
            Map result = cloudinary.uploader().destroy(publicId, options);
            return "ok".equals(result.get("result"));
        } catch (IOException e) {
            e.printStackTrace();
            throw new RuntimeException("Failed to delete file");
        }
    }
}
