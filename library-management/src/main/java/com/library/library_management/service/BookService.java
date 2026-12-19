package com.library.library_management.service;
import com.library.library_management.entity.Book;
import com.library.library_management.repository.BookRepository;
import com.library.library_management.util.IdGenerator;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.List;
import java.util.UUID;

@Service
public class BookService {
    private final BookRepository bookRepo;

    public BookService(BookRepository bookRepo) {
        this.bookRepo = bookRepo;
    }

    public List<Book> findAll() { return bookRepo.findAll(); }

    public List<Book> findByCategory(String category) {
        return bookRepo.findByCategory(category);
    }

    public List<Book> search(String keyword) {
        return bookRepo.findByTitleContainingIgnoreCase(keyword);
    }

    public Book addBook(String title, String author, String category,
                        Integer quantity, String description, MultipartFile cover) throws IOException {
        Book book = new Book();
        String code;
        do {
            code = IdGenerator.generateBookCode();
        } while (bookRepo.findByBookCode(code).isPresent());
        book.setBookCode(code);
        book.setTitle(title);
        book.setAuthor(author);
        book.setCategory(category);
        book.setTotalQuantity(quantity);
        book.setAvailableQuantity(quantity);
        book.setDescription(description);

        if (cover != null && !cover.isEmpty()) {
            String filename = UUID.randomUUID() + "_" + cover.getOriginalFilename();
            String uploadDir = System.getProperty("user.dir") + "/uploads/";
            File dir = new File(uploadDir);
            if (!dir.exists()) dir.mkdirs();
            cover.transferTo(new File(uploadDir + filename));
            book.setCoverUrl("/uploads/" + filename);
        }
        return bookRepo.save(book);
    }

    public Book updateBook(Long id, String title, String author, String category,
                           Integer quantity, String description, MultipartFile cover) throws IOException {
        Book book = bookRepo.findById(id).orElseThrow(() -> new RuntimeException("Book not found"));
        if (title != null) book.setTitle(title);
        if (author != null) book.setAuthor(author);
        if (category != null) book.setCategory(category);
        if (description != null) book.setDescription(description);
        if (quantity != null) {
            int borrowed = book.getTotalQuantity() - book.getAvailableQuantity();
            book.setTotalQuantity(quantity);
            book.setAvailableQuantity(Math.max(0, quantity - borrowed));
        }
        if (cover != null && !cover.isEmpty()) {
            String filename = UUID.randomUUID() + "_" + cover.getOriginalFilename();
            String uploadDir = System.getProperty("user.dir") + "/uploads/";
            new File(uploadDir).mkdirs();
            cover.transferTo(new File(uploadDir + filename));
            book.setCoverUrl("/uploads/" + filename);
        }
        return bookRepo.save(book);
    }

    public void deleteBook(Long id) {
        bookRepo.deleteById(id);
    }
}