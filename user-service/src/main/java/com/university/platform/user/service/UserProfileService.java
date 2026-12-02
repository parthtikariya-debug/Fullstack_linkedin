package com.university.platform.user.service;

import com.university.platform.user.dto.UserDtos.*;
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

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserProfileService {

    private final UserRepository userRepository;
    private final UniversityRepository universityRepository;

    public UserProfileResponse getById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return UserProfileResponse.from(user);
    }

    public List<UserProfileResponse> getByIds(List<Long> ids) {
        if (ids == null || ids.isEmpty()) return List.of();
        return userRepository.findAllById(ids).stream()
                .map(UserProfileResponse::from)
                .toList();
    }

    public List<UserProfileResponse> search(String q, Role role, Long universityId) {
        return userRepository.searchUsers(q, role, universityId).stream()
                .filter(User::isActive)
                .map(UserProfileResponse::from)
                .toList();
    }

    @Transactional
    public UserProfileResponse updateProfile(Long userId, UpdateProfileRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (req.fullName() != null && !req.fullName().isBlank()) user.setFullName(req.fullName().trim());
        if (req.headline() != null) user.setHeadline(req.headline());
        if (req.bio() != null) user.setBio(req.bio());
        if (req.profilePictureUrl() != null) user.setProfilePictureUrl(req.profilePictureUrl());
        if (req.degree() != null) user.setDegree(req.degree());
        if (req.department() != null) user.setDepartment(req.department());
        if (req.graduationYear() != null) user.setGraduationYear(req.graduationYear());
        if (req.companyName() != null) user.setCompanyName(req.companyName());
        if (req.recruiterTitle() != null) user.setRecruiterTitle(req.recruiterTitle());

        if (req.universityId() != null) {
            if (user.getRole() == Role.UNIVERSITY_ADMIN
                    && user.getUniversityId() != null
                    && !req.universityId().equals(user.getUniversityId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "University administrators cannot change their assigned university");
            }
            University uni = universityRepository.findById(req.universityId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "University not found"));
            if (!req.universityId().equals(user.getUniversityId())) {
                user.setUniversityId(uni.getId());
                user.setUniversityName(uni.getName());
                boolean domainMatch = uni.getDomain() != null && user.getEmail().endsWith("@" + uni.getDomain().toLowerCase());
                user.setUniversityVerified(domainMatch);
            }
        } else if (req.universityName() != null && user.getRole() != Role.UNIVERSITY_ADMIN) {
            user.setUniversityName(req.universityName());
        }

        if (req.skills() != null) {
            user.getSkills().clear();
            user.getSkills().addAll(req.skills());
        }
        if (req.achievements() != null) {
            user.getAchievements().clear();
            user.getAchievements().addAll(req.achievements());
        }
        if (req.projects() != null) {
            user.getProjects().clear();
            req.projects().forEach(p -> user.getProjects().add(p.toEntity()));
        }
        if (req.experiences() != null) {
            user.getExperiences().clear();
            req.experiences().forEach(e -> user.getExperiences().add(e.toEntity()));
        }

        return UserProfileResponse.from(userRepository.save(user));
    }
}
