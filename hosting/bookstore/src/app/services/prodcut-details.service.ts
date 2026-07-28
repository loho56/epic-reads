import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProductDetailsService {
  constructor(private http: HttpClient) {}

  getProductDetails(bookId: number): Observable<any> {
    const url = `https://epicreads.free.nf/php/getBooks.php?book_id=${bookId}`;
    return this.http.get<any>(url).pipe(
      catchError(error => {
        console.error('Error fetching book details:', error);
        return of({ error: 'Failed to load book details.' });
      })
    );
  }
}