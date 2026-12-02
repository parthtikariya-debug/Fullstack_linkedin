package com.university.platform.user.repository;

import com.university.platform.user.entity.UniversityAnnouncement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UniversityAnnouncementRepository extends JpaRepository<UniversityAnnouncement, Long> {
    List<UniversityAnnouncement> findByUniversityIdOrderByCreatedAtDesc(Long universityId);
    List<UniversityAnnouncement> findTop15ByOrderByCreatedAtDesc();
}
