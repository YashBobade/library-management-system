package com.library.library_management.service;

import com.library.library_management.dto.BorrowRecordDTO;
import com.library.library_management.entity.*;
import com.library.library_management.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BorrowService {

    private final BorrowRecordRepository borrowRepo;
    private final BookRepository bookRepo;
    private final UserRepository userRepo;
    private final LibrarySettingsRepository settingsRepo;

    public BorrowService(BorrowRecordRepository borrowRepo,
                         BookRepository bookRepo,
                         UserRepository userRepo,
                         LibrarySettingsRepository settingsRepo) {
        this.borrowRepo = borrowRepo;
        this.bookRepo = bookRepo;
        this.userRepo = userRepo;
        this.settingsRepo = settingsRepo;
    }

    private LibrarySettings settings() {
        return settingsRepo.findById(1L).orElseGet(() -> {
            LibrarySettings s = new LibrarySettings();
            return settingsRepo.save(s);
        });
    }

    @Transactional
    public BorrowRecord issueBook(String studentCode, Long bookId, LocalDate customDueDate) {
        LibrarySettings st = settings();
        User user = userRepo.findByStudentCode(studentCode)
                .orElseThrow(() -> new RuntimeException("Student not found: " + studentCode));
        Book book = bookRepo.findById(bookId)
                .orElseThrow(() -> new RuntimeException("Book not found"));
        if (book.getAvailableQuantity() <= 0)
            throw new RuntimeException("Book out of stock");

        book.setAvailableQuantity(book.getAvailableQuantity() - 1);
        bookRepo.save(book);

        BorrowRecord record = new BorrowRecord();
        record.setUser(user);
        record.setBook(book);
        record.setBorrowDate(LocalDate.now());
        record.setDueDate(customDueDate != null ? customDueDate
                : LocalDate.now().plusDays(st.getBorrowDays()));
        record.setStatus(BorrowStatus.BORROWED);
        record.setFineAmount(0.0);
        record.setFinePaid(false);
        return borrowRepo.save(record);
    }

    @Transactional
    public BorrowRecord returnBook(Long recordId) {
        LibrarySettings st = settings();
        BorrowRecord record = borrowRepo.findById(recordId)
                .orElseThrow(() -> new RuntimeException("Record not found"));
        if (record.getStatus() == BorrowStatus.RETURNED)
            throw new RuntimeException("Already returned");

        LocalDate today = LocalDate.now();
        record.setReturnDate(today);

        if (today.isAfter(record.getDueDate())) {
            long overdue = ChronoUnit.DAYS.between(record.getDueDate(), today);
            record.setFineAmount(overdue * st.getFinePerDay());
        }
        record.setStatus(BorrowStatus.RETURNED);

        Book book = record.getBook();
        book.setAvailableQuantity(book.getAvailableQuantity() + 1);
        bookRepo.save(book);
        return borrowRepo.save(record);
    }

    @Transactional
    public BorrowRecord renewBook(Long recordId, LocalDate newDue, boolean isStudent) {
        BorrowRecord record = borrowRepo.findById(recordId)
                .orElseThrow(() -> new RuntimeException("Record not found"));
        if (record.getStatus() == BorrowStatus.RETURNED)
            throw new RuntimeException("Already returned");

        if (isStudent) {
            LocalDate max = record.getDueDate().plusDays(7);
            if (newDue.isAfter(max))
                throw new RuntimeException("Student can renew max 7 days");
        }

        record.setDueDate(newDue);
        if (LocalDate.now().isAfter(newDue)) {
            long od = ChronoUnit.DAYS.between(newDue, LocalDate.now());
            record.setFineAmount(od * settings().getFinePerDay());
        } else {
            record.setFineAmount(0.0);
        }
        return borrowRepo.save(record);
    }

    @Transactional
    public void payFine(Long recordId) {
        BorrowRecord record = borrowRepo.findById(recordId)
                .orElseThrow(() -> new RuntimeException("Record not found"));
        if (record.getFineAmount() <= 0) throw new RuntimeException("No fine to pay");
        if (Boolean.TRUE.equals(record.getFinePaid())) throw new RuntimeException("Already paid");

        User user = record.getUser();
        user.setTotalDue(user.getTotalDue() + record.getFineAmount());
        userRepo.save(user);

        record.setFinePaid(true);
        borrowRepo.save(record);
    }

    public List<BorrowRecordDTO> getStudentRecords(Long userId) {
        return borrowRepo.findByUserIdOrderByBorrowDateDesc(userId)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<BorrowRecordDTO> getAllRecords() {
        return borrowRepo.findAllByOrderByBorrowDateDesc()
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<BorrowRecordDTO> getOverdueRecords() {
        return getAllRecords().stream()
                .filter(r -> "BORROWED".equals(r.getStatus()) && r.getOverdueDays() > 0)
                .collect(Collectors.toList());
    }

    private BorrowRecordDTO toDTO(BorrowRecord r) {
        BorrowRecordDTO dto = new BorrowRecordDTO();
        dto.setId(r.getId());
        dto.setUserId(r.getUser().getId());
        dto.setStudentCode(r.getUser().getStudentCode());
        dto.setStudentName(r.getUser().getFullName());
        dto.setBookId(r.getBook().getId());
        dto.setBookTitle(r.getBook().getTitle());
        dto.setBookAuthor(r.getBook().getAuthor());
        dto.setBorrowDate(r.getBorrowDate());
        dto.setDueDate(r.getDueDate());
        dto.setReturnDate(r.getReturnDate());
        dto.setStatus(r.getStatus().name());
        dto.setFineAmount(r.getFineAmount());
        dto.setFinePaid(r.getFinePaid());

        if (r.getStatus() == BorrowStatus.BORROWED && LocalDate.now().isAfter(r.getDueDate())) {
            long od = ChronoUnit.DAYS.between(r.getDueDate(), LocalDate.now());
            dto.setOverdueDays(od);
            dto.setFineAmount(od * settings().getFinePerDay());
        } else {
            dto.setOverdueDays(0L);
        }
        return dto;
    }
}