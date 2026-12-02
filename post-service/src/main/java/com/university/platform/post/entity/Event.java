package com.university.platform.post.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;

@Entity
@Table(name = "events")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, length = 3000)
    private String description;

    @Builder.Default
    private String eventType = "WORKSHOP";

    @Column(nullable = false)
    private Long organizerId;

    private String organizerName;
    private Long universityId;
    private String universityName;
    private String location;

    @Builder.Default
    private boolean online = false;

    private String meetingLink;
    private String startTime;
    private String endTime;
    private Integer maxAttendees;
    private String imageUrl;

    @CreationTimestamp
    private Instant createdAt;
}
