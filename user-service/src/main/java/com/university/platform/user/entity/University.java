package com.university.platform.user.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "universities")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class University {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    private String shortName;
    private String domain;
    private String location;
    private String website;

    @Column(length = 2000)
    private String description;

    private String logoUrl;
    private String bannerUrl;

    @Builder.Default
    private boolean verified = false;

    private Instant verifiedAt;
    private Long adminUserId;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "university_departments", joinColumns = @JoinColumn(name = "university_id"))
    @Column(name = "department")
    @Builder.Default
    private List<String> departments = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "university_communities", joinColumns = @JoinColumn(name = "university_id"))
    @Column(name = "community")
    @Builder.Default
    private List<String> communities = new ArrayList<>();

    @CreationTimestamp
    private Instant createdAt;

    @UpdateTimestamp
    private Instant updatedAt;
}
