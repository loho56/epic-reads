import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private orderApiUrl = 'https://epicreads.free.nf/php/save-order.php';
  private apiUrl = 'https://epicreads.free.nf/php/send_email.php';
  private apiUrl2 = 'https://epicreads.free.nf/php/send_admin_email.php';
  constructor(private http: HttpClient) {}

  saveOrder(order: any): Observable<any> {
    return this.http.post<any>(this.orderApiUrl, order);
  }
  sendOrderEmail(orderData: any) {
    return this.http.post(this.apiUrl, orderData);
  }
  sendAdminEmail(orderData: any) {
    return this.http.post(this.apiUrl2, orderData);
  }
}
