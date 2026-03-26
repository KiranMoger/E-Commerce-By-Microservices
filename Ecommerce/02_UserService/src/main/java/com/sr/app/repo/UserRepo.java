package com.sr.app.repo;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.sr.app.constants.UserRole;
import com.sr.app.entity.User;

import java.util.Optional;

public interface UserRepo extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    Optional<User> findByUserId(String userId);

    @Query("SELECT u FROM User u WHERE :text IS NULL OR LOWER(u.name) LIKE LOWER(CONCAT('%', :text, '%')) " +
           "OR LOWER(u.email) LIKE LOWER(CONCAT('%', :text, '%'))")
    Page<User> searchByText(@Param("text") String text, Pageable pageable);

    Page<User> findByRole(UserRole role, Pageable pageable);

    @Query("SELECT u FROM User u " +
           "WHERE u.role = :role " +
           "AND (:text IS NULL OR LOWER(u.name) LIKE LOWER(CONCAT('%', :text, '%')) " +
           "OR LOWER(u.email) LIKE LOWER(CONCAT('%', :text, '%')))")
    Page<User> findByRoleAndText(@Param("role") UserRole role,
                                 @Param("text") String text,
                                 Pageable pageable);
}
