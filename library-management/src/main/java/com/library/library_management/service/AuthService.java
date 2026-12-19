package com.library.library_management.service;

import com.library.library_management.dto.*;
import com.library.library_management.entity.User;
import com.library.library_management.repository.UserRepository;
import com.library.library_management.util.IdGenerator;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepo;
    private final PasswordEncoder encoder;

    public AuthService(UserRepository userRepo, PasswordEncoder encoder) {
        this.userRepo = userRepo;
        this.encoder = encoder;
    }

    public User register(RegisterRequest req) {
        if (userRepo.findByUsername(req.getUsername()).isPresent()) {
            throw new RuntimeException("Username already exists");
        }

        User user = new User();
        user.setUsername(req.getUsername());
        user.setPassword(encoder.encode(req.getPassword()));
        user.setRole(User.Role.valueOf(req.getRole().toUpperCase()));
        user.setFullName(req.getFullName());
        user.setEmail(req.getEmail());

        if (user.getRole() == User.Role.STUDENT) {
            String code;
            do {
                code = IdGenerator.generateStudentCode();
            } while (userRepo.findByStudentCode(code).isPresent());
            user.setStudentCode(code);
        }
        return userRepo.save(user);
    }

    public LoginResponse login(LoginRequest req) {
        User user = userRepo.findByUsername(req.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // ✅ Password match: plain password vs BCrypt hash
        if (!encoder.matches(req.getPassword(), user.getPassword())) {
            throw new RuntimeException("Wrong password");
        }

        // ✅ Role ka name string me bhejein: ADMIN / LIBRARIAN / STUDENT
        return new LoginResponse(
                user.getId(),
                user.getRole().name(),
                user.getStudentCode(),
                user.getFullName(),
                user.getUsername()
        );
    }
}