package com.library.library_management.controller;

import com.library.library_management.dto.BorrowRecordDTO;
import com.library.library_management.dto.RegisterRequest;
import com.library.library_management.entity.BorrowStatus;
import com.library.library_management.entity.LibrarySettings;
import com.library.library_management.entity.User;
import com.library.library_management.repository.*;
import com.library.library_management.service.AuthService;
import com.library.library_management.service.BorrowService;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepo;
    private final BookRepository bookRepo;
    private final BorrowRecordRepository borrowRepo;
    private final LibrarySettingsRepository settingsRepo;
    private final AuthService authService;
    private final BorrowService borrowService;

    public AdminController(UserRepository userRepo,
                           BookRepository bookRepo,
                           BorrowRecordRepository borrowRepo,
                           LibrarySettingsRepository settingsRepo,
                           AuthService authService,
                           BorrowService borrowService) {
        this.userRepo = userRepo;
        this.bookRepo = bookRepo;
        this.borrowRepo = borrowRepo;
        this.settingsRepo = settingsRepo;
        this.authService = authService;
        this.borrowService = borrowService;
    }

    // ============== LIBRARIANS ==============

    @GetMapping("/librarians")
    public List<User> allLibrarians() {
        return userRepo.findByRole(User.Role.LIBRARIAN);
    }

    @PostMapping("/librarians")
    public User addLibrarian(@RequestBody RegisterRequest req) {
        req.setRole("LIBRARIAN");
        return authService.register(req);
    }

    @PutMapping("/librarians/{id}")
    public User updateLibrarian(@PathVariable Long id, @RequestBody Map<String, String> body) {
        User u = userRepo.findById(id).orElseThrow(() -> new RuntimeException("Librarian not found"));
        if (body.get("fullName") != null) u.setFullName(body.get("fullName"));
        if (body.get("email") != null) u.setEmail(body.get("email"));
        return userRepo.save(u);
    }

    @DeleteMapping("/librarians/{id}")
    public void deleteLibrarian(@PathVariable Long id) {
        userRepo.deleteById(id);
    }

    // ============== STUDENTS ==============

    @GetMapping("/students")
    public List<Map<String, Object>> allStudents() {
        List<User> students = userRepo.findByRole(User.Role.STUDENT);
        List<Map<String, Object>> result = new ArrayList<>();
        for (User s : students) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", s.getId());
            m.put("username", s.getUsername());
            m.put("fullName", s.getFullName());
            m.put("email", s.getEmail());
            m.put("studentCode", s.getStudentCode());
            m.put("totalDue", s.getTotalDue());
            m.put("createdAt", s.getCreatedAt());
            m.put("borrowRecords", borrowService.getStudentRecords(s.getId()));
            result.add(m);
        }
        return result;
    }

    @GetMapping("/students/{id}/records")
    public List<BorrowRecordDTO> studentRecords(@PathVariable Long id) {
        return borrowService.getStudentRecords(id);
    }

    @DeleteMapping("/students/{id}")
    public void deleteStudent(@PathVariable Long id) {
        userRepo.deleteById(id);
    }

    // ============== BOOKS & TRANSACTIONS ==============

    @GetMapping("/books")
    public Object allBooks() {
        return bookRepo.findAll();
    }

    @GetMapping("/transactions")
    public Object allTransactions() {
        return borrowService.getAllRecords();
    }

    // ============== SETTINGS ==============

    @GetMapping("/settings")
    public LibrarySettings getSettings() {
        return settingsRepo.findById(1L)
                .orElseGet(() -> settingsRepo.save(new LibrarySettings()));
    }

    @PutMapping("/settings")
    public LibrarySettings updateSettings(@RequestBody LibrarySettings s) {
        s.setId(1L);
        return settingsRepo.save(s);
    }

    // ============== REPORTS / DASHBOARD ==============

    @GetMapping("/reports")
    public Map<String, Object> reports() {
        Map<String, Object> m = new LinkedHashMap<>();

        long totalBooks = bookRepo.count();
        long totalStudents = userRepo.findByRole(User.Role.STUDENT).size();
        long totalLibrarians = userRepo.findByRole(User.Role.LIBRARIAN).size();
        long totalIssued = borrowRepo.findByStatus(BorrowStatus.BORROWED).size();

        long availableBooks = bookRepo.findAll().stream()
                .mapToLong(b -> b.getAvailableQuantity() == null ? 0 : b.getAvailableQuantity())
                .sum();

        var overdue = borrowService.getOverdueRecords();

        double totalFineCollected = borrowRepo.findAll().stream()
                .filter(r -> Boolean.TRUE.equals(r.getFinePaid()))
                .mapToDouble(r -> r.getFineAmount() == null ? 0 : r.getFineAmount())
                .sum();

        // Most borrowed books
        Map<String, Long> counts = new HashMap<>();
        borrowRepo.findAll().forEach(r ->
                counts.merge(r.getBook().getTitle(), 1L, Long::sum));
        List<Map.Entry<String, Long>> mostBorrowed = counts.entrySet().stream()
                .sorted((a, b) -> Long.compare(b.getValue(), a.getValue()))
                .limit(5)
                .toList();

        // Monthly issue & return reports
        Map<String, Long> monthlyIssue = new TreeMap<>();
        Map<String, Long> monthlyReturn = new TreeMap<>();
        borrowRepo.findAll().forEach(r -> {
            if (r.getBorrowDate() != null) {
                String k = r.getBorrowDate().getYear() + "-"
                        + String.format("%02d", r.getBorrowDate().getMonthValue());
                monthlyIssue.merge(k, 1L, Long::sum);
            }
            if (r.getReturnDate() != null) {
                String k = r.getReturnDate().getYear() + "-"
                        + String.format("%02d", r.getReturnDate().getMonthValue());
                monthlyReturn.merge(k, 1L, Long::sum);
            }
        });

        m.put("totalBooks", totalBooks);
        m.put("totalStudents", totalStudents);
        m.put("totalLibrarians", totalLibrarians);
        m.put("totalIssuedBooks", totalIssued);
        m.put("availableBooks", availableBooks);
        m.put("overdueBooks", overdue.size());
        m.put("totalFineCollected", totalFineCollected);
        m.put("monthlyIssueReport", monthlyIssue);
        m.put("monthlyReturnReport", monthlyReturn);
        m.put("mostBorrowedBooks", mostBorrowed);
        return m;
    }
}