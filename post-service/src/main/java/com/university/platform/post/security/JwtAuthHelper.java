package com.university.platform.post.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;

@Component
public class JwtAuthHelper {

    public record AuthUser(
            Long userId,
            String email,
            String role,
            String fullName,
            Long universityId,
            String universityName
    ) {}

    private final SecretKey key;

    public JwtAuthHelper(@Value("${app.jwt.secret}") String secret) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    public AuthUser requireUser(HttpServletRequest request) {
        AuthUser user = optionalUser(request);
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing or invalid authorization token");
        }
        return user;
    }

    public AuthUser optionalUser(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return null;
        }
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(authHeader.substring(7))
                    .getPayload();
            Number uniIdNum = claims.get("universityId", Number.class);
            return new AuthUser(
                    claims.get("userId", Number.class).longValue(),
                    claims.getSubject(),
                    claims.get("role", String.class),
                    claims.get("fullName", String.class),
                    uniIdNum != null ? uniIdNum.longValue() : null,
                    claims.get("universityName", String.class)
            );
        } catch (Exception e) {
            return null;
        }
    }
}
