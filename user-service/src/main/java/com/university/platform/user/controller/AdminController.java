package com.university.platform.user.controller;

import com.university.platform.user.dto.AdminDtos.*;
import com.university.platform.user.dto.UniversityDtos.UniversityResponse;
import com.university.platform.user.dto.UserDtos.UserProfileResponse;
import com.university.platform.user.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/stats")
    public AdminStatsResponse getStats() {
        return adminService.getStats();
    }

    @GetMapping("/users")
    public List<UserProfileResponse> listUsers() {
        return adminService.listAllUsers();
    }

    @PatchMapping("/users/{id}")
    public UserProfileResponse updateUser(@PathVariable Long id, @RequestBody UpdateUserAdminRequest req) {
        return adminService.updateUser(id, req);
    }

    @GetMapping("/universities/pending")
    public List<UniversityResponse> pendingUniversities() {
        return adminService.listPendingUniversities();
    }

    @PostMapping("/universities/{id}/verify")
    public UniversityResponse verifyUniversity(@PathVariable Long id) {
        return adminService.verifyUniversity(id);
    }

    @DeleteMapping("/universities/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteUniversity(@PathVariable Long id) {
        adminService.deleteUniversity(id);
    }
}
