package com.university.platform.connection.repository;

import com.university.platform.connection.entity.Connection;
import com.university.platform.connection.entity.ConnectionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ConnectionRepository extends JpaRepository<Connection, Long> {

    @Query("""
        SELECT c FROM Connection c
        WHERE (c.requesterId = :userA AND c.receiverId = :userB)
           OR (c.requesterId = :userB AND c.receiverId = :userA)
    """)
    Optional<Connection> findBetween(@Param("userA") Long userA, @Param("userB") Long userB);

    @Query("""
        SELECT c FROM Connection c
        WHERE c.status = :status AND (c.requesterId = :userId OR c.receiverId = :userId)
        ORDER BY c.updatedAt DESC
    """)
    List<Connection> findByUserAndStatus(@Param("userId") Long userId, @Param("status") ConnectionStatus status);

    List<Connection> findByReceiverIdAndStatusOrderByCreatedAtDesc(Long receiverId, ConnectionStatus status);

    List<Connection> findByRequesterIdAndStatusOrderByCreatedAtDesc(Long requesterId, ConnectionStatus status);
}
