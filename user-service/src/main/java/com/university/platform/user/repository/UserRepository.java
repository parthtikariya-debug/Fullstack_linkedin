package com.university.platform.user.repository;

import com.university.platform.user.entity.Role;
import com.university.platform.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    List<User> findByUniversityId(Long universityId);
    List<User> findByRole(Role role);
    long countByRole(Role role);
    long countByActiveTrue();

    @Query("""
        SELECT DISTINCT u FROM User u
        LEFT JOIN u.skills s
        WHERE (:q IS NULL OR :q = '' OR
            LOWER(u.fullName) LIKE LOWER(CONCAT('%', :q, '%')) OR
            LOWER(COALESCE(u.headline, '')) LIKE LOWER(CONCAT('%', :q, '%')) OR
            LOWER(COALESCE(u.universityName, '')) LIKE LOWER(CONCAT('%', :q, '%')) OR
            LOWER(COALESCE(u.department, '')) LIKE LOWER(CONCAT('%', :q, '%')) OR
            LOWER(COALESCE(s, '')) LIKE LOWER(CONCAT('%', :q, '%')))
        AND (:role IS NULL OR u.role = :role)
        AND (:universityId IS NULL OR u.universityId = :universityId)
        ORDER BY u.fullName ASC
    """)
    List<User> searchUsers(@Param("q") String q,
                           @Param("role") Role role,
                           @Param("universityId") Long universityId);
}
