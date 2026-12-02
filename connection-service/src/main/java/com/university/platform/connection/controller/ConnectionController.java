package com.university.platform.connection.controller;

import com.university.platform.connection.entity.Connection;
import com.university.platform.connection.security.JwtAuthHelper;
import com.university.platform.connection.service.ConnectionService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/connections")
@RequiredArgsConstructor
public class ConnectionController {

    private final ConnectionService connectionService;
    private final JwtAuthHelper jwtAuthHelper;

    @PostMapping("/request/{targetUserId}")
    @ResponseStatus(HttpStatus.CREATED)
    public Connection sendRequest(@PathVariable Long targetUserId, HttpServletRequest request) {
        return connectionService.sendRequest(jwtAuthHelper.requireUser(request), targetUserId);
    }

    @PostMapping("/{id}/accept")
    public Connection accept(@PathVariable Long id, HttpServletRequest request) {
        return connectionService.accept(jwtAuthHelper.requireUser(request), id);
    }

    @PostMapping("/{id}/reject")
    public Connection reject(@PathVariable Long id, HttpServletRequest request) {
        return connectionService.reject(jwtAuthHelper.requireUser(request), id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@PathVariable Long id, HttpServletRequest request) {
        connectionService.remove(jwtAuthHelper.requireUser(request), id);
    }

    @GetMapping
    public List<Connection> listAccepted(HttpServletRequest request) {
        return connectionService.getAccepted(jwtAuthHelper.requireUser(request).userId());
    }

    @GetMapping("/ids")
    public List<Long> listConnectedIds(HttpServletRequest request) {
        return connectionService.getConnectedUserIds(jwtAuthHelper.requireUser(request).userId());
    }

    @GetMapping("/requests/incoming")
    public List<Connection> incoming(HttpServletRequest request) {
        return connectionService.getIncomingPending(jwtAuthHelper.requireUser(request).userId());
    }

    @GetMapping("/requests/outgoing")
    public List<Connection> outgoing(HttpServletRequest request) {
        return connectionService.getOutgoingPending(jwtAuthHelper.requireUser(request).userId());
    }

    @GetMapping("/status/{otherUserId}")
    public Map<String, Object> status(@PathVariable Long otherUserId, HttpServletRequest request) {
        return connectionService.getStatusWith(jwtAuthHelper.requireUser(request).userId(), otherUserId);
    }
}
