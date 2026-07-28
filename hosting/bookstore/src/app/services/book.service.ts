import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BookService {
  private apiUrl = 'https://epicreads.free.nf/php/admin';
  
  constructor(private http: HttpClient) {}
  getBooks(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/getBooks.php`);
  }

  addBook(book: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/addBook.php`, book);
  }

  editBook(id: number, book: any): Observable<any> {
    const payload = { ...book, book_id: id };
    return this.http.post(`${this.apiUrl}/editBook.php`, payload);
  }
  

  deleteBook(id: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/deleteBook.php`, { id, action: 'delete' });
}
}
