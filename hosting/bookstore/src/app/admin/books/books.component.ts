import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BookService } from '../../services/book.service';

interface Book {
  book_id: number;
  title: string;
  author: string;
  genre: string;
  serie: string;
  description: string;
  image_url: string;
  pages: number;
  copies: number;
  price: number;
}

@Component({
  selector: 'app-books',
  templateUrl: './books.component.html',
  styleUrls: ['./books.component.css']
})
export class BooksComponent implements OnInit {
  books: Book[] = [];
  bookForm: FormGroup;
  editBookForm: FormGroup;
  showAddForm: boolean = false;
  showEditForm: boolean = false;
  formHasChanged: boolean = false;
  bookToEdit: Book | null = null;

  currentPage: number = 1;
  itemsPerPage: number = 5;
  totalPages: number = 1;
  displayedBooks: Book[] = [];

  constructor(private bookService: BookService, private fb: FormBuilder) {
    this.bookForm = this.fb.group({
      title: ['', Validators.required],
      author: ['', Validators.required],
      genre: ['', Validators.required],
      serie: ['', Validators.required],
      description: ['', Validators.required],
      image_url: ['', Validators.required],
      pages: [0, [Validators.required, Validators.min(1)]],
      copies: [0, [Validators.required, Validators.min(1)]],
      price: [0.0, [Validators.required, Validators.min(0)]]
    });

    this.editBookForm = this.fb.group({
      title: ['', Validators.required],
      author: ['', Validators.required],
      genre: ['', Validators.required],
      serie: ['', Validators.required],
      description: ['', Validators.required],
      image_url: ['', Validators.required],
      pages: [0, [Validators.required, Validators.min(1)]],
      copies: [0, [Validators.required, Validators.min(1)]],
      price: [0.0, [Validators.required, Validators.min(0)]]
    });

    this.editBookForm.valueChanges.subscribe(() => {
      if (this.bookToEdit) {
        this.formHasChanged = Object.keys(this.editBookForm.value).some(
          key => this.editBookForm.value[key] !== (this.bookToEdit as any)[key]
        );
      }
    });
  }

  ngOnInit() {
    this.fetchBooks();
  }

  fetchBooks() {
    this.bookService.getBooks().subscribe(data => {
      this.books = data;
      this.totalPages = Math.ceil(this.books.length / this.itemsPerPage);
      this.updateDisplayedBooks();
    });
  }

  updateDisplayedBooks() {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.displayedBooks = this.books.slice(startIndex, endIndex);
  }

  startAddBook() {
    this.showAddForm = true;
    this.showEditForm = false;
    this.bookToEdit = null;
    this.bookForm.reset();
    this.formHasChanged = false;
  }

  startEditBook(bookId: number) {
    const book = this.books.find(b => b.book_id === bookId);
    if (book) {
      this.showEditForm = true;
      this.showAddForm = false;
      this.bookToEdit = book;
      this.editBookForm.setValue({
        title: book.title,
        author: book.author,
        genre: book.genre,
        serie: book.serie,
        description: book.description,
        image_url: book.image_url,
        pages: book.pages,
        copies: book.copies,
        price: book.price
      });
      this.formHasChanged = false;
      window.scrollTo(0, 0);
    }
  }

  addBook() {
    if (this.bookForm.valid) {
      this.bookService.addBook(this.bookForm.value).subscribe(() => {
        this.fetchBooks();
        this.cancelForm();
      });
    }
  }

  submitEditBook() {
    if (this.editBookForm.valid && this.formHasChanged && this.bookToEdit) {
      this.bookService.editBook(this.bookToEdit.book_id, this.editBookForm.value).subscribe({
        next: (response) => {
          if (response.success) {
            alert('Book updated successfully!');
            this.fetchBooks();
            this.cancelForm();
          } else {
            alert(response.message || 'Failed to update the book.');
          }
        },
        error: (err) => {
          console.error('Error updating book:', err);
          alert('An error occurred while updating the book.');
        }
      });
    }
  }

  cancelForm() {
    this.showAddForm = false;
    this.showEditForm = false;
    this.bookForm.reset();
    this.editBookForm.reset();
    this.formHasChanged = false;
  }

  deleteBook(bookId: number) {
    this.bookService.deleteBook(bookId).subscribe(() => this.fetchBooks());
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updateDisplayedBooks();
    }
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updateDisplayedBooks();
    }
  }
}