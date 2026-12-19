# 📚 Library Management System

Full-stack library management system with **Spring Boot + MySQL + React (Vite)**.

## Features

### Admin
- Login / Dashboard
- Manage Librarians (CRUD)
- Manage Students (view records)
- View Books & Transactions
- Reports (total books, students, issued, overdue, fine, monthly issue/return, most borrowed)
- Library Settings (borrow days, fine/day, max books)
- Profile & Change Password

### Librarian
- Login / Dashboard
- Add / Update / Delete Books (publisher, year, ISBN, cover upload)
- Issue Books to Students (custom due date)
- Return / Renew Books
- View Overdue Books & Fines
- Manage Students

### Student
- Register / Login
- View Books (search, category filter, availability)
- Borrow History (with due date, overdue, fine)
- Extend Due Date (+7 days)
- Profile & Change Password

## Tech Stack
- **Backend**: Spring Boot 4.x, Spring Data JPA, Spring Security (BCrypt), MySQL, Hibernate
- **Frontend**: React 18, Vite, React Router, Axios
- **Database**: MySQL 8

## Setup

### Backend
1. MySQL me database create karein: `library_db`
2. `application.properties` me MySQL credentials update karein
3. Run: `mvn spring-boot:run` (or IntelliJ se Run)
4. Backend runs on `http://localhost:8080`

### Frontend
```bash
cd frontend
npm install
npm run dev
