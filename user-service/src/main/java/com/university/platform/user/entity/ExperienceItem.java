package com.university.platform.user.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Embeddable
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExperienceItem {
    private String title;
    private String company;
    private String duration;
    @Column(length = 1000)
    private String description;
}
