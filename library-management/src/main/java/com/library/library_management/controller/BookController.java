package com.library.library_management.controller;

import com.library.library_management.entity.Book;
import com.library.library_management.repository.BookRepository;
import com.library.library_management.util.IdGenerator;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/books")
public class BookController {

    private final BookRepository bookRepo;

    public BookController(BookRepository bookRepo) {
        this.bookRepo = bookRepo;
    }

    @GetMapping
    public List<Book> listAll() {
        return bookRepo.findAll();
    }

    @GetMapping("/category/{category}")
    public List<Book> byCategory(@PathVariable String category) {
        return bookRepo.findByCategory(category);
    }

    @GetMapping("/search")
    public List<Book> search(@RequestParam String keyword) {
        return bookRepo.findByTitleContainingIgnoreCase(keyword);
    }

    @PostMapping
    public Book addBook(@RequestParam String title,
                        @RequestParam String author,
                        @RequestParam String category,
                        @RequestParam Integer quantity,
                        @RequestParam(required = false) String description,
                        @RequestParam(required = false) String publisher,
                        @RequestParam(required = false) Integer publicationYear,
                        @RequestParam(required = false) String isbn,
                        @RequestParam(required = false) MultipartFile cover) throws IOException {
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
        book.setPublisher(publisher);
        book.setPublicationYear(publicationYear);
        book.setIsbn(isbn);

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

    @PutMapping("/{id}")
    public Book updateBook(@PathVariable Long id,
                           @RequestParam(required = false) String title,
                           @RequestParam(required = false) String author,
                           @RequestParam(required = false) String category,
                           @RequestParam(required = false) Integer quantity,
                           @RequestParam(required = false) String description,
                           @RequestParam(required = false) String publisher,
                           @RequestParam(required = false) Integer publicationYear,
                           @RequestParam(required = false) String isbn,
                           @RequestParam(required = false) MultipartFile cover) throws IOException {
        Book book = bookRepo.findById(id).orElseThrow(() -> new RuntimeException("Book not found"));
        if (title != null) book.setTitle(title);
        if (author != null) book.setAuthor(author);
        if (category != null) book.setCategory(category);
        if (description != null) book.setDescription(description);
        if (publisher != null) book.setPublisher(publisher);
        if (publicationYear != null) book.setPublicationYear(publicationYear);
        if (isbn != null) book.setIsbn(isbn);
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

    @DeleteMapping("/{id}")
    public void deleteBook(@PathVariable Long id) {
        bookRepo.deleteById(id);
    }
}