package com.university.platform.user.service;

import com.university.platform.user.dto.AuthDtos.*;
import com.university.platform.user.dto.UserDtos.UserProfileResponse;
import com.university.platform.user.entity.Role;
import com.university.platform.user.entity.University;
import com.university.platform.user.entity.User;
import com.university.platform.user.repository.UniversityRepository;
import com.university.platform.user.repository.UserRepository;
import com.university.platform.user.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final UniversityRepository universityRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthResponse register(RegisterRequest req) {
        if (req.role() == Role.PLATFORM_ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot self-register as platform admin");
        }
        String normalizedEmail = req.email().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }

        Long uniId = req.universityId();
        String uniName = req.universityName();
        boolean uniVerified = false;

        if (uniId != null) {
            University uni = universityRepository.findById(uniId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "University not found"));
            uniName = uni.getName();
            if (uni.getDomain() != null && normalizedEmail.endsWith("@" + uni.getDomain().toLowerCase())) {
                uniVerified = true;
            }
        } else if (uniName != null && !uniName.isBlank()) {
            var existing = universityRepository.findByNameIgnoreCase(uniName.trim());
            if (existing.isPresent()) {
                uniId = existing.get().getId();
                uniName = existing.get().getName();
                if (existing.get().getDomain() != null && normalizedEmail.endsWith("@" + existing.get().getDomain().toLowerCase())) {
                    uniVerified = true;
                }
            }
        }

        String defaultHeadline = switch (req.role()) {
            case STUDENT -> (req.degree() != null ? req.degree() : "Student") + (uniName != null ? " at " + uniName : "");
            case ALUMNI -> "Alumni" + (uniName != null ? " • " + uniName : "");
            case UNIVERSITY_ADMIN -> "University Administrator" + (uniName != null ? " at " + uniName : "");
            case RECRUITER -> (req.recruiterTitle() != null ? req.recruiterTitle() : "Talent Recruiter")
                    + (req.companyName() != null ? " at " + req.companyName() : "");
            case PLATFORM_ADMIN -> "Platform Administrator";
        };

        User user = User.builder()
                .fullName(req.fullName().trim())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(req.password()))
                .role(req.role())
                .headline(defaultHeadline)
                .universityId(uniId)
                .universityName(uniName)
                .universityVerified(uniVerified)
                .degree(req.degree())
                .department(req.department())
                .graduationYear(req.graduationYear())
                .companyName(req.companyName())
                .recruiterTitle(req.recruiterTitle())
                .active(true)
                .verified(uniVerified)
                .build();

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(saved);
        return new AuthResponse(token, UserProfileResponse.from(saved));
    }

    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmail(req.email().trim().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        if (!user.isActive()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Your account has been deactivated");
        }

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, UserProfileResponse.from(user));
    }
}
