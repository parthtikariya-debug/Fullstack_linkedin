package com.university.platform.user.service;

import com.university.platform.user.dto.UniversityDtos.*;
import com.university.platform.user.dto.UserDtos.UserProfileResponse;
import com.university.platform.user.entity.Role;
import com.university.platform.user.entity.University;
import com.university.platform.user.entity.UniversityAnnouncement;
import com.university.platform.user.entity.User;
import com.university.platform.user.repository.UniversityAnnouncementRepository;
import com.university.platform.user.repository.UniversityRepository;
import com.university.platform.user.repository.UserRepository;
import com.university.platform.user.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UniversityService {

    private final UniversityRepository universityRepository;
    private final UniversityAnnouncementRepository announcementRepository;
    private final UserRepository userRepository;
    private final NotificationClient notificationClient;

    public List<UniversityResponse> listAll(String q) {
        return universityRepository.searchUniversities(q).stream()
                .map(u -> UniversityResponse.from(u, userRepository.findByUniversityId(u.getId()).size()))
                .toList();
    }

    public UniversityResponse getById(Long id) {
        University uni = universityRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "University not found"));
        long members = userRepository.findByUniversityId(id).size();
        return UniversityResponse.from(uni, members);
    }

    @Transactional
    public UniversityResponse create(CreateUniversityRequest req, UserPrincipal principal) {
        if (principal.role() != Role.UNIVERSITY_ADMIN && principal.role() != Role.PLATFORM_ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only university or platform administrators can register a university");
        }
        if (principal.role() == Role.UNIVERSITY_ADMIN) {
            User actor = userRepository.findById(principal.userId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
            if (actor.getUniversityId() != null) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "University administrator is already assigned to a university");
            }
        }
        if (universityRepository.findByNameIgnoreCase(req.name().trim()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "University already exists");
        }
        University uni = University.builder()
                .name(req.name().trim())
                .shortName(req.shortName())
                .domain(req.domain())
                .location(req.location())
                .website(req.website())
                .description(req.description())
                .logoUrl(req.logoUrl())
                .bannerUrl(req.bannerUrl())
                .verified(principal.role() == Role.PLATFORM_ADMIN)
                .adminUserId(principal.userId())
                .departments(req.departments() != null ? new ArrayList<>(req.departments()) : new ArrayList<>())
                .communities(req.communities() != null ? new ArrayList<>(req.communities()) : new ArrayList<>())
                .build();
        University saved = universityRepository.save(uni);

        if (principal.role() == Role.UNIVERSITY_ADMIN) {
            userRepository.findById(principal.userId()).ifPresent(u -> {
                u.setUniversityId(saved.getId());
                u.setUniversityName(saved.getName());
                userRepository.save(u);
            });
        }
        return UniversityResponse.from(saved, userRepository.findByUniversityId(saved.getId()).size());
    }

    private User assertCanManageUniversity(Long universityId, University uni, UserPrincipal principal) {
        User actor = userRepository.findById(principal.userId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        boolean isPlatformAdmin = principal.role() == Role.PLATFORM_ADMIN;
        boolean isOwnUniAdmin = principal.role() == Role.UNIVERSITY_ADMIN
                && (universityId.equals(actor.getUniversityId()) || principal.userId().equals(uni.getAdminUserId()));
        if (!isPlatformAdmin && !isOwnUniAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not authorized to manage this university");
        }
        return actor;
    }

    @Transactional
    public UniversityResponse update(Long id, UpdateUniversityRequest req, UserPrincipal principal) {
        University uni = universityRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "University not found"));

        assertCanManageUniversity(id, uni, principal);

        if (req.name() != null && !req.name().isBlank()) uni.setName(req.name().trim());
        if (req.shortName() != null) uni.setShortName(req.shortName());
        if (req.domain() != null) uni.setDomain(req.domain());
        if (req.location() != null) uni.setLocation(req.location());
        if (req.website() != null) uni.setWebsite(req.website());
        if (req.description() != null) uni.setDescription(req.description());
        if (req.logoUrl() != null) uni.setLogoUrl(req.logoUrl());
        if (req.bannerUrl() != null) uni.setBannerUrl(req.bannerUrl());
        if (req.departments() != null) {
            uni.getDepartments().clear();
            uni.getDepartments().addAll(req.departments());
        }
        if (req.communities() != null) {
            uni.getCommunities().clear();
            uni.getCommunities().addAll(req.communities());
        }

        University saved = universityRepository.save(uni);
        return UniversityResponse.from(saved, userRepository.findByUniversityId(id).size());
    }

    public List<UserProfileResponse> getMembers(Long universityId) {
        return userRepository.findByUniversityId(universityId).stream()
                .filter(User::isActive)
                .map(UserProfileResponse::from)
                .toList();
    }

    public List<AnnouncementResponse> getAnnouncements(Long universityId) {
        return announcementRepository.findByUniversityIdOrderByCreatedAtDesc(universityId).stream()
                .map(AnnouncementResponse::from)
                .toList();
    }

    public List<AnnouncementResponse> getRecentAnnouncements() {
        return announcementRepository.findTop15ByOrderByCreatedAtDesc().stream()
                .map(AnnouncementResponse::from)
                .toList();
    }

    @Transactional
    public AnnouncementResponse createAnnouncement(Long universityId, AnnouncementRequest req, UserPrincipal principal) {
        University uni = universityRepository.findById(universityId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "University not found"));

        User author = assertCanManageUniversity(universityId, uni, principal);

        UniversityAnnouncement announcement = UniversityAnnouncement.builder()
                .universityId(uni.getId())
                .universityName(uni.getName())
                .authorId(author.getId())
                .authorName(author.getFullName())
                .title(req.title().trim())
                .content(req.content().trim())
                .category(req.category() != null ? req.category() : "GENERAL")
                .build();

        UniversityAnnouncement saved = announcementRepository.save(announcement);

        // Notify university members
        userRepository.findByUniversityId(universityId).stream()
                .filter(u -> !u.getId().equals(author.getId()) && u.isActive())
                .forEach(member -> notificationClient.sendNotification(
                        member.getId(),
                        author.getId(),
                        uni.getShortName() != null ? uni.getShortName() : uni.getName(),
                        "UNIVERSITY_ANNOUNCEMENT",
                        uni.getName() + ": " + saved.getTitle(),
                        saved.getContent().length() > 120 ? saved.getContent().substring(0, 117) + "..." : saved.getContent(),
                        "/universities/" + uni.getId()
                ));

        return AnnouncementResponse.from(saved);
    }

    @Transactional
    public UserProfileResponse verifyStudentAffiliation(Long universityId, Long targetUserId, UserPrincipal principal) {
        University uni = universityRepository.findById(universityId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "University not found"));
        User actor = assertCanManageUniversity(universityId, uni, principal);

        User target = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Target user not found"));
        if (principal.role() != Role.PLATFORM_ADMIN && target.getUniversityId() != null && !universityId.equals(target.getUniversityId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot verify a student affiliated with another university");
        }
        target.setUniversityId(uni.getId());
        target.setUniversityName(uni.getName());
        target.setUniversityVerified(true);
        target.setVerified(true);
        User saved = userRepository.save(target);

        notificationClient.sendNotification(
                saved.getId(),
                actor.getId(),
                uni.getName(),
                "UNIVERSITY_ANNOUNCEMENT",
                "University Affiliation Verified",
                "Your affiliation with " + uni.getName() + " has been verified.",
                "/profile/" + saved.getId()
        );

        return UserProfileResponse.from(saved);
    }
}
