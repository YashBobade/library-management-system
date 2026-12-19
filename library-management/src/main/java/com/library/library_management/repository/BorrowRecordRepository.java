package com.library.library_management.repository;

import com.library.library_management.entity.BorrowRecord;
import com.library.library_management.entity.BorrowStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BorrowRecordRepository extends JpaRepository<BorrowRecord, Long> {
    List<BorrowRecord> findByUserIdOrderByBorrowDateDesc(Long userId);
    List<BorrowRecord> findByUserIdAndStatus(Long userId, BorrowStatus status);
    List<BorrowRecord> findByStatus(BorrowStatus status);
    List<BorrowRecord> findAllByOrderByBorrowDateDesc();
}