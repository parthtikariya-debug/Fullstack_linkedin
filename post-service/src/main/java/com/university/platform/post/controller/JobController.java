package com.university.platform.post.controller;

import com.university.platform.post.entity.JobApplication;
import com.university.platform.post.entity.JobListing;
import com.university.platform.post.repository.JobApplicationRepository;
import com.university.platform.post.repository.JobListingRepository;
import com.university.platform.post.security.JwtAuthHelper;
import com.university.platform.post.security.JwtAuthHelper.AuthUser;
import com.university.platform.post.service.InterServiceClient;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/jobs")
@RequiredArgsConstructor
public class JobController {

    private final JobListingRepository jobRepository;
    private final JobApplicationRepository applicationRepository;
    private final JwtAuthHelper jwtAuthHelper;
    private final InterServiceClient interServiceClient;

    public record CreateJobRequest(
            @NotBlank String title,
            @NotBlank String companyName,
            @NotBlank String description,
            String jobType,
            String location,
            boolean remote,
            String salaryRange,
            List<String> skillsRequired,
            Long universityId,
            String universityName,
            String deadline
    ) {}

    public record ApplyJobRequest(String resumeUrl, String coverLetter) {}
    public record UpdateStatusRequest(@NotBlank String status) {}

    public record JobResponse(
            Long id,
            Long recruiterId,
            String recruiterName,
            String companyName,
            String title,
            String description,
            String jobType,
            String location,
            boolean remote,
            String salaryRange,
            List<String> skillsRequired,
            Long universityId,
            String universityName,
            String deadline,
            boolean active,
            long applicantCount,
            boolean appliedByMe,
            String myApplicationStatus,
            Instant createdAt
    ) {}

    public record MyApplicationResponse(
            JobApplication application,
            JobListing job
    ) {}

    @GetMapping
    public List<JobResponse> listJobs(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Boolean remote,
            HttpServletRequest request) {
        AuthUser user = jwtAuthHelper.optionalUser(request);
        Long userId = user != null ? user.userId() : null;

        return jobRepository.findByActiveTrueOrderByCreatedAtDesc().stream()
                .filter(j -> {
                    if (q != null && !q.isBlank()) {
                        String query = q.toLowerCase();
                        boolean match = j.getTitle().toLowerCase().contains(query)
                                || j.getCompanyName().toLowerCase().contains(query)
                                || j.getDescription().toLowerCase().contains(query)
                                || (j.getSkillsRequired() != null && j.getSkillsRequired().stream().anyMatch(s -> s.toLowerCase().contains(query)));
                        if (!match) return false;
                    }
                    if (type != null && !type.isBlank() && !type.equalsIgnoreCase("ALL")) {
                        if (!type.equalsIgnoreCase(j.getJobType())) return false;
                    }
                    if (remote != null && remote && !j.isRemote()) {
                        return false;
                    }
                    return true;
                })
                .map(j -> toResponse(j, userId))
                .toList();
    }

    @GetMapping("/my-listings")
    public List<JobResponse> myListings(HttpServletRequest request) {
        AuthUser user = jwtAuthHelper.requireUser(request);
        return jobRepository.findByRecruiterIdOrderByCreatedAtDesc(user.userId()).stream()
                .map(j -> toResponse(j, user.userId()))
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public JobResponse createJob(@Valid @RequestBody CreateJobRequest req, HttpServletRequest request) {
        AuthUser user = jwtAuthHelper.requireUser(request);
        if (!List.of("RECRUITER", "UNIVERSITY_ADMIN", "PLATFORM_ADMIN").contains(user.role())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only recruiters and admins can post opportunities");
        }
        if ("UNIVERSITY_ADMIN".equals(user.role()) && req.universityId() != null && !req.universityId().equals(user.universityId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "University administrators can only post opportunities for their own university");
        }
        JobListing job = JobListing.builder()
                .recruiterId(user.userId())
                .recruiterName(user.fullName())
                .companyName(req.companyName().trim())
                .title(req.title().trim())
                .description(req.description().trim())
                .jobType(req.jobType() != null ? req.jobType() : "INTERNSHIP")
                .location(req.location())
                .remote(req.remote())
                .salaryRange(req.salaryRange())
                .skillsRequired(req.skillsRequired() != null ? req.skillsRequired() : List.of())
                .universityId(req.universityId())
                .universityName(req.universityName())
                .deadline(req.deadline())
                .active(true)
                .build();
        return toResponse(jobRepository.save(job), user.userId());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteJob(@PathVariable Long id, HttpServletRequest request) {
        AuthUser user = jwtAuthHelper.requireUser(request);
        JobListing job = jobRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found"));
        if (!job.getRecruiterId().equals(user.userId()) && !"PLATFORM_ADMIN".equals(user.role())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not authorized");
        }
        job.setActive(false);
        jobRepository.save(job);
    }

    @PostMapping("/{id}/apply")
    @ResponseStatus(HttpStatus.CREATED)
    public JobApplication apply(@PathVariable Long id,
                                @RequestBody(required = false) ApplyJobRequest req,
                                HttpServletRequest request) {
        AuthUser user = jwtAuthHelper.requireUser(request);
        if (!List.of("STUDENT", "ALUMNI").contains(user.role())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only students and alumni can apply for opportunities");
        }
        JobListing job = jobRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found"));

        if (applicationRepository.existsByJobIdAndApplicantId(id, user.userId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You have already applied for this opportunity");
        }

        JobApplication app = applicationRepository.save(JobApplication.builder()
                .jobId(id)
                .applicantId(user.userId())
                .applicantName(user.fullName())
                .applicantEmail(user.email())
                .applicantUniversity(user.universityName())
                .resumeUrl(req != null ? req.resumeUrl() : null)
                .coverLetter(req != null ? req.coverLetter() : null)
                .status("APPLIED")
                .build());

        interServiceClient.sendNotification(
                job.getRecruiterId(),
                user.userId(),
                user.fullName(),
                "JOB_APPLICATION",
                "New Application: " + job.getTitle(),
                user.fullName() + " applied for " + job.getTitle() + " at " + job.getCompanyName(),
                "/jobs"
        );
        return app;
    }

    @GetMapping("/applications/my")
    public List<MyApplicationResponse> myApplications(HttpServletRequest request) {
        AuthUser user = jwtAuthHelper.requireUser(request);
        return applicationRepository.findByApplicantIdOrderByAppliedAtDesc(user.userId()).stream()
                .map(app -> new MyApplicationResponse(app, jobRepository.findById(app.getJobId()).orElse(null)))
                .toList();
    }

    @GetMapping("/{id}/applications")
    public List<JobApplication> jobApplications(@PathVariable Long id, HttpServletRequest request) {
        AuthUser user = jwtAuthHelper.requireUser(request);
        JobListing job = jobRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found"));
        if (!job.getRecruiterId().equals(user.userId()) && !"PLATFORM_ADMIN".equals(user.role())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not authorized to view applicants");
        }
        return applicationRepository.findByJobIdOrderByAppliedAtDesc(id);
    }

    @PatchMapping("/applications/{applicationId}/status")
    public JobApplication updateApplicationStatus(@PathVariable Long applicationId,
                                                  @Valid @RequestBody UpdateStatusRequest req,
                                                  HttpServletRequest request) {
        AuthUser user = jwtAuthHelper.requireUser(request);
        JobApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found"));
        JobListing job = jobRepository.findById(app.getJobId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found"));

        if (!job.getRecruiterId().equals(user.userId()) && !"PLATFORM_ADMIN".equals(user.role())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not authorized");
        }
        app.setStatus(req.status().toUpperCase());
        JobApplication saved = applicationRepository.save(app);

        interServiceClient.sendNotification(
                app.getApplicantId(),
                user.userId(),
                job.getCompanyName(),
                "JOB_STATUS",
                "Application Update: " + job.getTitle(),
                "Your application status at " + job.getCompanyName() + " is now " + saved.getStatus(),
                "/jobs"
        );
        return saved;
    }

    private JobResponse toResponse(JobListing j, Long userId) {
        long count = applicationRepository.countByJobId(j.getId());
        var myApp = userId != null ? applicationRepository.findByJobIdAndApplicantId(j.getId(), userId) : java.util.Optional.<JobApplication>empty();
        return new JobResponse(
                j.getId(),
                j.getRecruiterId(),
                j.getRecruiterName(),
                j.getCompanyName(),
                j.getTitle(),
                j.getDescription(),
                j.getJobType(),
                j.getLocation(),
                j.isRemote(),
                j.getSalaryRange(),
                j.getSkillsRequired() == null ? List.of() : List.copyOf(j.getSkillsRequired()),
                j.getUniversityId(),
                j.getUniversityName(),
                j.getDeadline(),
                j.isActive(),
                count,
                myApp.isPresent(),
                myApp.map(JobApplication::getStatus).orElse(null),
                j.getCreatedAt()
        );
    }
}
