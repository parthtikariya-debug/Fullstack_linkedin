package com.university.platform.user.controller;

import com.university.platform.user.dto.UserDtos.*;
import com.university.platform.user.entity.Role;
import com.university.platform.user.security.UserPrincipal;
import com.university.platform.user.service.UserProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    private final UserProfileService userProfileService;

    @GetMapping("/me")
    public UserProfileResponse getMyProfile(@AuthenticationPrincipal UserPrincipal principal) {
        return userProfileService.getById(principal.userId());
    }

    @PutMapping("/me")
    public UserProfileResponse updateMyProfile(@AuthenticationPrincipal UserPrincipal principal,
                                               @RequestBody UpdateProfileRequest req) {
        return userProfileService.updateProfile(principal.userId(), req);
    }

    @GetMapping("/search")
    public List<UserProfileResponse> searchUsers(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Role role,
            @RequestParam(required = false) Long universityId) {
        return userProfileService.search(q, role, universityId);
    }

    @GetMapping("/batch")
    public List<UserProfileResponse> getUsersBatch(@RequestParam List<Long> ids) {
        return userProfileService.getByIds(ids);
    }

    @GetMapping("/{id}")
    public UserProfileResponse getUserById(@PathVariable Long id) {
        return userProfileService.getById(id);
    }
}
