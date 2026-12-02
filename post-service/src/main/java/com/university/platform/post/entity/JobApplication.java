package com.university.platform.post.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;

@Entity
@Table(name = "job_applications", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"jobId", "applicantId"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long jobId;

    @Column(nullable = false)
    private Long applicantId;

    @Column(nullable = false)
    private String applicantName;

    private String applicantEmail;
    private String applicantUniversity;
    private String resumeUrl;

    @Column(length = 2000)
    private String coverLetter;

    @Builder.Default
    private String status = "APPLIED";

    @CreationTimestamp
    private Instant appliedAt;

    @UpdateTimestamp
    private Instant updatedAt;
}
