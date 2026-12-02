package com.university.platform.user.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.Map;

@Component
public class NotificationClient {

    private final RestClient restClient;

    public NotificationClient(@Value("${app.services.notification-url:http://localhost:8084}") String baseUrl) {
        this.restClient = RestClient.builder().baseUrl(baseUrl).build();
    }

    public void sendNotification(Long userId, Long actorId, String actorName,
                                 String type, String title, String message, String link) {
        try {
            restClient.post()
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
            // Notification delivery is best-effort so core flows never fail if notification-service is restarting
        }
    }
}
