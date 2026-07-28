import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AdminProductsService {
  private apiUrl = 'http://localhost/project/admin/get_order_books.php';

  constructor(private http: HttpClient) {}

  getProductsByOrderId(orderId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}${orderId}`);
  }
}
