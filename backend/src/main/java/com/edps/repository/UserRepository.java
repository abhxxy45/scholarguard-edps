package com.edps.repository;

import com.edps.entity.User;
import com.edps.entity.enums.AccountStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsername(String username);

    Optional<User> findByEmail(String email);

    boolean existsByUsername(String username);

    boolean existsByEmail(String email);

    List<User> findByRoleId(Long roleId);

    List<User> findByRole(com.edps.entity.Role role);

    long countByRoleId(Long roleId);

    List<User> findByStatus(AccountStatus status);
}
