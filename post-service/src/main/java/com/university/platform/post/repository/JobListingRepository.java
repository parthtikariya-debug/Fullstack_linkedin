package com.university.platform.post.repository;

import com.university.platform.post.entity.JobListing;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface JobListingRepository extends JpaRepository<JobListing, Long> {
    List<JobListing> findByActiveTrueOrderByCreatedAtDesc();
    List<JobListing> findByRecruiterIdOrderByCreatedAtDesc(Long recruiterId);
}
