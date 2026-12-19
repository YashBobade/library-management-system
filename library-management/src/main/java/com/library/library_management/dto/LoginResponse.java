package com.library.library_management.dto;

public class LoginResponse {

    private Long id;
    private String role;
    private String studentCode;
    private String fullName;
    private String username;

    public LoginResponse(Long id, String role, String studentCode, String fullName, String username) {
        this.id = id;
        this.role = role;
        this.studentCode = studentCode;
        this.fullName = fullName;
        this.username = username;
    }

    public Long getId() { return id; }
    public String getRole() { return role; }
    public String getStudentCode() { return studentCode; }
    public String getFullName() { return fullName; }
    public String getUsername() { return username; }
}