package com.university.platform.user.repository;

import com.university.platform.user.entity.University;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UniversityRepository extends JpaRepository<University, Long> {
    Optional<University> findByNameIgnoreCase(String name);
    Optional<University> findByDomainIgnoreCase(String domain);
    List<University> findByVerifiedFalse();
    long countByVerifiedTrue();

    @Query("""
        SELECT u FROM University u
        WHERE (:q IS NULL OR :q = '' OR
            LOWER(u.name) LIKE LOWER(CONCAT('%', :q, '%')) OR
            LOWER(COALESCE(u.shortName, '')) LIKE LOWER(CONCAT('%', :q, '%')) OR
            LOWER(COALESCE(u.location, '')) LIKE LOWER(CONCAT('%', :q, '%')))
        ORDER BY u.verified DESC, u.name ASC
    """)
    List<University> searchUniversities(@Param("q") String q);
}
