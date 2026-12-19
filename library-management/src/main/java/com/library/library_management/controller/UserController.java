package com.library.library_management.controller;

import com.library.library_management.entity.User;
import com.library.library_management.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepo;
    private final PasswordEncoder encoder;

    public UserController(UserRepository userRepo, PasswordEncoder encoder) {
        this.userRepo = userRepo;
        this.encoder = encoder;
    }

    @GetMapping("/students")
    public List<User> allStudents() {
        return userRepo.findByRole(User.Role.STUDENT);
    }

    @GetMapping("/by-code/{studentCode}")
    public User byCode(@PathVariable String studentCode) {
        return userRepo.findByStudentCode(studentCode)
                .orElseThrow(() -> new RuntimeException("Student not found"));
    }

    @GetMapping("/{id}")
    public User byId(@PathVariable Long id) {
        return userRepo.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PutMapping("/{id}")
    public User updateProfile(@PathVariable Long id, @RequestBody Map<String, String> body) {
        User u = userRepo.findById(id).orElseThrow();
        if (body.get("fullName") != null) u.setFullName(body.get("fullName"));
        if (body.get("email") != null) u.setEmail(body.get("email"));
        return userRepo.save(u);
    }

    @PostMapping("/{id}/change-password")
    public void changePassword(@PathVariable Long id, @RequestBody Map<String, String> body) {
        User u = userRepo.findById(id).orElseThrow();
        String oldPw = body.get("oldPassword");
        String newPw = body.get("newPassword");
        if (!encoder.matches(oldPw, u.getPassword()))
            throw new RuntimeException("Old password incorrect");
        u.setPassword(encoder.encode(newPw));
        userRepo.save(u);
    }
}