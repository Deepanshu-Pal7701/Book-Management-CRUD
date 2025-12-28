package com.example.bookcrud.service;

import com.example.bookcrud.model.Book;
import java.util.List;

public interface BookService {

    Book addBook(Book book);

    List<Book> getAllBooks();

    Book updateBook(Long id, Book book);

    void deleteBook(Long id);
}
