package com.university.platform.user.dto;

import com.university.platform.user.entity.ExperienceItem;
import com.university.platform.user.entity.ProjectItem;
import com.university.platform.user.entity.Role;
import com.university.platform.user.entity.User;

import java.time.Instant;
import java.util.List;

public class UserDtos {

    public record ProjectDto(String title, String description, String link, String techStack) {
        public static ProjectDto from(ProjectItem item) {
            return new ProjectDto(item.getTitle(), item.getDescription(), item.getLink(), item.getTechStack());
        }
        public ProjectItem toEntity() {
            return new ProjectItem(title, description, link, techStack);
        }
    }

    public record ExperienceDto(String title, String company, String duration, String description) {
        public static ExperienceDto from(ExperienceItem item) {
            return new ExperienceDto(item.getTitle(), item.getCompany(), item.getDuration(), item.getDescription());
        }
        public ExperienceItem toEntity() {
            return new ExperienceItem(title, company, duration, description);
        }
    }

    public record UserProfileResponse(
            Long id,
            String email,
            String fullName,
            Role role,
            String headline,
            String bio,
            String profilePictureUrl,
            Long universityId,
            String universityName,
            boolean universityVerified,
            String degree,
            String department,
            Integer graduationYear,
            String companyName,
            String recruiterTitle,
            List<String> skills,
            List<String> achievements,
            List<ProjectDto> projects,
            List<ExperienceDto> experiences,
            boolean active,
            boolean verified,
            Instant createdAt
    ) {
        public static UserProfileResponse from(User u) {
            return new UserProfileResponse(
                    u.getId(),
                    u.getEmail(),
                    u.getFullName(),
                    u.getRole(),
                    u.getHeadline(),
                    u.getBio(),
                    u.getProfilePictureUrl(),
                    u.getUniversityId(),
                    u.getUniversityName(),
                    u.isUniversityVerified(),
                    u.getDegree(),
                    u.getDepartment(),
                    u.getGraduationYear(),
                    u.getCompanyName(),
                    u.getRecruiterTitle(),
                    u.getSkills() == null ? List.of() : List.copyOf(u.getSkills()),
                    u.getAchievements() == null ? List.of() : List.copyOf(u.getAchievements()),
                    u.getProjects() == null ? List.of() : u.getProjects().stream().map(ProjectDto::from).toList(),
                    u.getExperiences() == null ? List.of() : u.getExperiences().stream().map(ExperienceDto::from).toList(),
                    u.isActive(),
                    u.isVerified(),
                    u.getCreatedAt()
            );
        }
    }

    public record UpdateProfileRequest(
            String fullName,
            String headline,
            String bio,
            String profilePictureUrl,
            Long universityId,
            String universityName,
            String degree,
            String department,
            Integer graduationYear,
            String companyName,
            String recruiterTitle,
            List<String> skills,
            List<String> achievements,
            List<ProjectDto> projects,
            List<ExperienceDto> experiences
    ) {}
}
