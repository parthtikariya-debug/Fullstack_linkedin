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
public class ProjectItem {
    private String title;
    @Column(length = 1000)
    private String description;
    private String link;
    private String techStack;
}
