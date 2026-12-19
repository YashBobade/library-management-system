package com.library.library_management.repository;

import com.library.library_management.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    Optional<User> findByStudentCode(String studentCode);
    List<User> findByRole(User.Role role);
}