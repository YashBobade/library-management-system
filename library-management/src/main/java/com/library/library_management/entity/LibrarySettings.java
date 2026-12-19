package com.library.library_management.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "library_settings")
public class LibrarySettings {

    @Id
    private Long id = 1L;

    private Integer borrowDays = 7;
    private Double finePerDay = 5.0;
    private Integer maxBooksPerStudent = 5;
    private String libraryName = "City Library";
    private String contactEmail = "admin@library.com";

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Integer getBorrowDays() { return borrowDays; }
    public void setBorrowDays(Integer borrowDays) { this.borrowDays = borrowDays; }
    public Double getFinePerDay() { return finePerDay; }
    public void setFinePerDay(Double finePerDay) { this.finePerDay = finePerDay; }
    public Integer getMaxBooksPerStudent() { return maxBooksPerStudent; }
    public void setMaxBooksPerStudent(Integer maxBooksPerStudent) { this.maxBooksPerStudent = maxBooksPerStudent; }
    public String getLibraryName() { return libraryName; }
    public void setLibraryName(String libraryName) { this.libraryName = libraryName; }
    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }
}