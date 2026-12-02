package com.university.platform.notification.controller;

import com.university.platform.notification.entity.Notification;
import com.university.platform.notification.repository.NotificationRepository;
import com.university.platform.notification.security.JwtAuthHelper;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationRepository notificationRepository;
    private final JwtAuthHelper jwtAuthHelper;

    public record CreateNotificationRequest(
            Long userId,
            Long actorId,
            String actorName,
            String type,
            String title,
            String message,
            String link
    ) {}

    @PostMapping("/internal")
    @ResponseStatus(HttpStatus.CREATED)
    public Notification createInternal(@RequestBody CreateNotificationRequest req) {
        if (req.userId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "userId is required");
        }
        Notification n = Notification.builder()
                .userId(req.userId())
                .actorId(req.actorId())
                .actorName(req.actorName())
                .type(req.type() != null ? req.type() : "GENERAL")
                .title(req.title() != null ? req.title() : "Notification")
                .message(req.message())
                .link(req.link())
                .read(false)
                .build();
        return notificationRepository.save(n);
    }

    @GetMapping
    public List<Notification> listMyNotifications(HttpServletRequest request) {
        Long userId = jwtAuthHelper.requireUserId(request);
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @GetMapping("/unread-count")
    public Map<String, Long> unreadCount(HttpServletRequest request) {
        Long userId = jwtAuthHelper.requireUserId(request);
        return Map.of("count", notificationRepository.countByUserIdAndReadFalse(userId));
    }

    @PatchMapping("/{id}/read")
    public Notification markRead(@PathVariable Long id, HttpServletRequest request) {
        Long userId = jwtAuthHelper.requireUserId(request);
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found"));
        if (!n.getUserId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not your notification");
        }
        n.setRead(true);
        return notificationRepository.save(n);
    }

    @PatchMapping("/read-all")
    public Map<String, Integer> markAllRead(HttpServletRequest request) {
        Long userId = jwtAuthHelper.requireUserId(request);
        List<Notification> list = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
        int updated = 0;
        for (Notification n : list) {
            if (!n.isRead()) {
                n.setRead(true);
                updated++;
            }
        }
        notificationRepository.saveAll(list);
        return Map.of("updated", updated);
    }
}
