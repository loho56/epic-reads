import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SearchService {
  private baseUrl = 'https://epicreads.free.nf/php/getSearched.php';

  constructor(private http: HttpClient) {}

  getSearchResults(query: string, criteria: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/getsearched.php`, {
      params: { query, criteria }
    });
  }
  getAllBooks(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/getsearched.php`, {
      params: { query: '', criteria: 'title' }
    });
  }
}
