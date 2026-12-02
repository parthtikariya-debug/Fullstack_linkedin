package com.university.platform.user.dto;

import com.university.platform.user.entity.Role;

public class AdminDtos {

    public record AdminStatsResponse(
            long totalUsers,
            long activeUsers,
            long totalStudents,
            long totalAlumni,
            long totalRecruiters,
            long totalUniversities,
            long verifiedUniversities,
            long pendingUniversities
    ) {}

    public record UpdateUserAdminRequest(
            Boolean active,
            Boolean verified,
            Boolean universityVerified,
            Role role
    ) {}
}
