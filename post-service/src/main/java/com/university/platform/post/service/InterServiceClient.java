package com.university.platform.post.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Component
public class InterServiceClient {

    public record UserSummary(
            Long id,
            String fullName,
            String role,
            String headline,
            String profilePictureUrl,
            Long universityId,
            String universityName
    ) {}

    private final RestClient userClient;
    private final RestClient notificationClient;
    private final RestClient connectionClient;

    public InterServiceClient(
            @Value("${app.services.user-url:http://localhost:8081}") String userUrl,
            @Value("${app.services.notification-url:http://localhost:8084}") String notificationUrl,
            @Value("${app.services.connection-url:http://localhost:8083}") String connectionUrl) {
        this.userClient = RestClient.builder().baseUrl(userUrl).build();
        this.notificationClient = RestClient.builder().baseUrl(notificationUrl).build();
        this.connectionClient = RestClient.builder().baseUrl(connectionUrl).build();
    }

    public UserSummary getUserProfile(Long userId) {
        try {
            return userClient.get()
                    .uri("/users/{id}", userId)
                    .retrieve()
                    .body(UserSummary.class);
        } catch (Exception e) {
            return null;
        }
    }

    public List<Long> getConnectedUserIds(String authHeader) {
        if (authHeader == null || authHeader.isBlank()) return List.of();
        try {
            List<Long> ids = connectionClient.get()
                    .uri("/connections/ids")
                    .header("Authorization", authHeader)
                    .retrieve()
                    .body(new ParameterizedTypeReference<List<Long>>() {});
            return ids != null ? ids : List.of();
        } catch (Exception e) {
            return List.of();
        }
    }

    public void sendNotification(Long userId, Long actorId, String actorName,
                                 String type, String title, String message, String link) {
        if (userId == null || userId.equals(actorId)) return;
        try {
            notificationClient.post()
                    .uri("/notifications/internal")
                    .body(Map.of(
                            "userId", userId,
                            "actorId", actorId != null ? actorId : 0L,
                            "actorName", actorName != null ? actorName : "Sphere",
                            "type", type,
                            "title", title,
                            "message", message,
                            "link", link != null ? link : "/"
                    ))
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ignored) {
        }
    }
}
