package com.university.platform.user.controller;

import com.university.platform.user.dto.UniversityDtos.*;
import com.university.platform.user.dto.UserDtos.UserProfileResponse;
import com.university.platform.user.security.UserPrincipal;
import com.university.platform.user.service.UniversityService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/universities")
@RequiredArgsConstructor
public class UniversityController {

    private final UniversityService universityService;

    @GetMapping
    public List<UniversityResponse> listUniversities(@RequestParam(required = false) String q) {
        return universityService.listAll(q);
    }

    @GetMapping("/announcements/recent")
    public List<AnnouncementResponse> recentAnnouncements() {
        return universityService.getRecentAnnouncements();
    }

    @GetMapping("/{id}")
    public UniversityResponse getUniversity(@PathVariable Long id) {
        return universityService.getById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UniversityResponse createUniversity(@Valid @RequestBody CreateUniversityRequest req,
                                               @AuthenticationPrincipal UserPrincipal principal) {
        return universityService.create(req, principal);
    }

    @PutMapping("/{id}")
    public UniversityResponse updateUniversity(@PathVariable Long id,
                                               @RequestBody UpdateUniversityRequest req,
                                               @AuthenticationPrincipal UserPrincipal principal) {
        return universityService.update(id, req, principal);
    }

    @GetMapping("/{id}/members")
    public List<UserProfileResponse> getMembers(@PathVariable Long id) {
        return universityService.getMembers(id);
    }

    @GetMapping("/{id}/announcements")
    public List<AnnouncementResponse> getAnnouncements(@PathVariable Long id) {
        return universityService.getAnnouncements(id);
    }

    @PostMapping("/{id}/announcements")
    @ResponseStatus(HttpStatus.CREATED)
    public AnnouncementResponse createAnnouncement(@PathVariable Long id,
                                                   @Valid @RequestBody AnnouncementRequest req,
                                                   @AuthenticationPrincipal UserPrincipal principal) {
        return universityService.createAnnouncement(id, req, principal);
    }

    @PostMapping("/{id}/verify-student/{userId}")
    public UserProfileResponse verifyStudent(@PathVariable Long id,
                                             @PathVariable Long userId,
                                             @AuthenticationPrincipal UserPrincipal principal) {
        return universityService.verifyStudentAffiliation(id, userId, principal);
    }
}
