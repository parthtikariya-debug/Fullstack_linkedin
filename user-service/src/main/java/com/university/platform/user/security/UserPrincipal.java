package com.university.platform.user.security;

import com.university.platform.user.entity.Role;

public record UserPrincipal(Long userId, String email, Role role, String fullName) {
}
