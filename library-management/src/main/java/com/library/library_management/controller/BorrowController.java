package com.library.library_management.controller;

import com.library.library_management.dto.BorrowRecordDTO;
import com.library.library_management.dto.IssueRequest;
import com.library.library_management.entity.BorrowRecord;
import com.library.library_management.service.BorrowService;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/borrow")
public class BorrowController {

    private final BorrowService borrowService;

    public BorrowController(BorrowService borrowService) {
        this.borrowService = borrowService;
    }

    @PostMapping("/issue")
    public BorrowRecord issue(@RequestBody IssueRequest req) {
        return borrowService.issueBook(req.getStudentCode(), req.getBookId(), req.getDueDate());
    }

    @PostMapping("/return/{recordId}")
    public BorrowRecord returnBook(@PathVariable Long recordId) {
        return borrowService.returnBook(recordId);
    }

    @PostMapping("/pay-fine/{recordId}")
    public void payFine(@PathVariable Long recordId) {
        borrowService.payFine(recordId);
    }

    @PostMapping("/renew/{recordId}")
    public BorrowRecord renew(@PathVariable Long recordId, @RequestBody Map<String, String> body) {
        LocalDate newDate = LocalDate.parse(body.get("dueDate"));
        boolean isStudent = "true".equals(body.get("isStudent"));
        return borrowService.renewBook(recordId, newDate, isStudent);
    }

    @GetMapping("/student/{userId}")
    public List<BorrowRecordDTO> studentRecords(@PathVariable Long userId) {
        return borrowService.getStudentRecords(userId);
    }

    @GetMapping("/all")
    public List<BorrowRecordDTO> allRecords() {
        return borrowService.getAllRecords();
    }

    @GetMapping("/overdue")
    public List<BorrowRecordDTO> overdue() {
        return borrowService.getOverdueRecords();
    }
}