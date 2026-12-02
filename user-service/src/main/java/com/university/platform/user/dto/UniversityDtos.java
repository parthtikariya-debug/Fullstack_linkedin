package com.university.platform.user.dto;

import com.university.platform.user.entity.University;
import com.university.platform.user.entity.UniversityAnnouncement;
import jakarta.validation.constraints.NotBlank;

import java.time.Instant;
import java.util.List;

public class UniversityDtos {

    public record CreateUniversityRequest(
            @NotBlank(message = "University name is required")
            String name,
            String shortName,
            String domain,
            String location,
            String website,
            String description,
            String logoUrl,
            String bannerUrl,
            List<String> departments,
            List<String> communities
    ) {}

    public record UpdateUniversityRequest(
            String name,
            String shortName,
            String domain,
            String location,
            String website,
            String description,
            String logoUrl,
            String bannerUrl,
            List<String> departments,
            List<String> communities
    ) {}

    public record UniversityResponse(
            Long id,
            String name,
            String shortName,
            String domain,
            String location,
            String website,
            String description,
            String logoUrl,
            String bannerUrl,
            boolean verified,
            Instant verifiedAt,
            Long adminUserId,
            List<String> departments,
            List<String> communities,
            long memberCount,
            Instant createdAt
    ) {
        public static UniversityResponse from(University u, long memberCount) {
            return new UniversityResponse(
                    u.getId(),
                    u.getName(),
                    u.getShortName(),
                    u.getDomain(),
                    u.getLocation(),
                    u.getWebsite(),
                    u.getDescription(),
                    u.getLogoUrl(),
                    u.getBannerUrl(),
                    u.isVerified(),
                    u.getVerifiedAt(),
                    u.getAdminUserId(),
                    u.getDepartments() == null ? List.of() : List.copyOf(u.getDepartments()),
                    u.getCommunities() == null ? List.of() : List.copyOf(u.getCommunities()),
                    memberCount,
                    u.getCreatedAt()
            );
        }
    }

    public record AnnouncementRequest(
            @NotBlank(message = "Title is required")
            String title,
            @NotBlank(message = "Content is required")
            String content,
            String category
    ) {}

    public record AnnouncementResponse(
            Long id,
            Long universityId,
            String universityName,
            Long authorId,
            String authorName,
            String title,
            String content,
            String category,
            Instant createdAt
    ) {
        public static AnnouncementResponse from(UniversityAnnouncement a) {
            return new AnnouncementResponse(
                    a.getId(),
                    a.getUniversityId(),
                    a.getUniversityName(),
                    a.getAuthorId(),
                    a.getAuthorName(),
                    a.getTitle(),
                    a.getContent(),
                    a.getCategory(),
                    a.getCreatedAt()
            );
        }
    }
}
