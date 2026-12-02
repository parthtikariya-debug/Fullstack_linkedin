package com.university.platform.connection.service;

import com.university.platform.connection.entity.Connection;
import com.university.platform.connection.entity.ConnectionStatus;
import com.university.platform.connection.repository.ConnectionRepository;
import com.university.platform.connection.security.JwtAuthHelper.AuthUser;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@Service
public class ConnectionService {

    private final ConnectionRepository connectionRepository;
    private final RestClient notificationClient;

    public ConnectionService(ConnectionRepository connectionRepository,
                             @Value("${app.services.notification-url:http://localhost:8084}") String notificationUrl) {
        this.connectionRepository = connectionRepository;
        this.notificationClient = RestClient.builder().baseUrl(notificationUrl).build();
    }

    @Transactional
    public Connection sendRequest(AuthUser actor, Long targetUserId) {
        if (actor.userId().equals(targetUserId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot connect with yourself");
        }
        var existing = connectionRepository.findBetween(actor.userId(), targetUserId);
        if (existing.isPresent()) {
            Connection conn = existing.get();
            if (conn.getStatus() == ConnectionStatus.ACCEPTED) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Already connected");
            }
            if (conn.getStatus() == ConnectionStatus.PENDING) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Connection request already pending");
            }
            conn.setRequesterId(actor.userId());
            conn.setReceiverId(targetUserId);
            conn.setStatus(ConnectionStatus.PENDING);
            Connection saved = connectionRepository.save(conn);
            notify(targetUserId, actor, "CONNECTION_REQUEST",
                    "New Connection Request",
                    actor.fullName() + " wants to connect with you on Sphere.",
                    "/network");
            return saved;
        }

        Connection saved = connectionRepository.save(Connection.builder()
                .requesterId(actor.userId())
                .receiverId(targetUserId)
                .status(ConnectionStatus.PENDING)
                .build());

        notify(targetUserId, actor, "CONNECTION_REQUEST",
                "New Connection Request",
                actor.fullName() + " wants to connect with you on Sphere.",
                "/network");
        return saved;
    }

    @Transactional
    public Connection accept(AuthUser actor, Long connectionId) {
        Connection conn = connectionRepository.findById(connectionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Connection not found"));
        if (!conn.getReceiverId().equals(actor.userId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the recipient can accept this request");
        }
        conn.setStatus(ConnectionStatus.ACCEPTED);
        Connection saved = connectionRepository.save(conn);

        notify(conn.getRequesterId(), actor, "CONNECTION_ACCEPTED",
                "Connection Accepted",
                actor.fullName() + " accepted your connection request.",
                "/profile/" + actor.userId());
        return saved;
    }

    @Transactional
    public Connection reject(AuthUser actor, Long connectionId) {
        Connection conn = connectionRepository.findById(connectionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Connection not found"));
        if (!conn.getReceiverId().equals(actor.userId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the recipient can reject this request");
        }
        conn.setStatus(ConnectionStatus.REJECTED);
        return connectionRepository.save(conn);
    }

    @Transactional
    public void remove(AuthUser actor, Long connectionId) {
        Connection conn = connectionRepository.findById(connectionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Connection not found"));
        if (!conn.getRequesterId().equals(actor.userId()) && !conn.getReceiverId().equals(actor.userId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not authorized to remove this connection");
        }
        connectionRepository.delete(conn);
    }

    public List<Connection> getAccepted(Long userId) {
        return connectionRepository.findByUserAndStatus(userId, ConnectionStatus.ACCEPTED);
    }

    public List<Long> getConnectedUserIds(Long userId) {
        return getAccepted(userId).stream()
                .map(c -> c.getRequesterId().equals(userId) ? c.getReceiverId() : c.getRequesterId())
                .distinct()
                .toList();
    }

    public List<Connection> getIncomingPending(Long userId) {
        return connectionRepository.findByReceiverIdAndStatusOrderByCreatedAtDesc(userId, ConnectionStatus.PENDING);
    }

    public List<Connection> getOutgoingPending(Long userId) {
        return connectionRepository.findByRequesterIdAndStatusOrderByCreatedAtDesc(userId, ConnectionStatus.PENDING);
    }

    public Map<String, Object> getStatusWith(Long userId, Long otherUserId) {
        var conn = connectionRepository.findBetween(userId, otherUserId);
        if (conn.isEmpty()) {
            return Map.of("status", "NONE");
        }
        Connection c = conn.get();
        return Map.of(
                "id", c.getId(),
                "status", c.getStatus().name(),
                "direction", c.getRequesterId().equals(userId) ? "OUTGOING" : "INCOMING"
        );
    }

    private void notify(Long targetUserId, AuthUser actor, String type, String title, String message, String link) {
        try {
            notificationClient.post()
                    .uri("/notifications/internal")
                    .body(Map.of(
                            "userId", targetUserId,
                            "actorId", actor.userId(),
                            "actorName", actor.fullName() != null ? actor.fullName() : "Someone",
                            "type", type,
                            "title", title,
                            "message", message,
                            "link", link
                    ))
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ignored) {
        }
    }
}
