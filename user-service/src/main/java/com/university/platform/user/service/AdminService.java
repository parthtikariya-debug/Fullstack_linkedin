package com.university.platform.user.service;

import com.university.platform.user.dto.AdminDtos.*;
import com.university.platform.user.dto.UniversityDtos.UniversityResponse;
import com.university.platform.user.dto.UserDtos.UserProfileResponse;
import com.university.platform.user.entity.Role;
import com.university.platform.user.entity.University;
import com.university.platform.user.entity.User;
import com.university.platform.user.repository.UniversityRepository;
import com.university.platform.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final UniversityRepository universityRepository;

    public AdminStatsResponse getStats() {
        long totalUsers = userRepository.count();
        long activeUsers = userRepository.countByActiveTrue();
        long totalStudents = userRepository.countByRole(Role.STUDENT);
        long totalAlumni = userRepository.countByRole(Role.ALUMNI);
        long totalRecruiters = userRepository.countByRole(Role.RECRUITER);
        long totalUniversities = universityRepository.count();
        long verifiedUniversities = universityRepository.countByVerifiedTrue();
        long pendingUniversities = totalUniversities - verifiedUniversities;

        return new AdminStatsResponse(
                totalUsers, activeUsers, totalStudents, totalAlumni,
                totalRecruiters, totalUniversities, verifiedUniversities, pendingUniversities
        );
    }

    public List<UserProfileResponse> listAllUsers() {
        return userRepository.findAll().stream()
                .map(UserProfileResponse::from)
                .toList();
    }

    @Transactional
    public UserProfileResponse updateUser(Long userId, UpdateUserAdminRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        if (req.active() != null) user.setActive(req.active());
        if (req.verified() != null) user.setVerified(req.verified());
        if (req.universityVerified() != null) user.setUniversityVerified(req.universityVerified());
        if (req.role() != null) user.setRole(req.role());
        return UserProfileResponse.from(userRepository.save(user));
    }

    public List<UniversityResponse> listPendingUniversities() {
        return universityRepository.findByVerifiedFalse().stream()
                .map(u -> UniversityResponse.from(u, userRepository.findByUniversityId(u.getId()).size()))
                .toList();
    }

    @Transactional
    public UniversityResponse verifyUniversity(Long universityId) {
        University uni = universityRepository.findById(universityId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "University not found"));
        uni.setVerified(true);
        uni.setVerifiedAt(Instant.now());
        University saved = universityRepository.save(uni);
        return UniversityResponse.from(saved, userRepository.findByUniversityId(universityId).size());
    }

    @Transactional
    public void deleteUniversity(Long universityId) {
        if (!universityRepository.existsById(universityId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "University not found");
        }
        universityRepository.deleteById(universityId);
    }
}
