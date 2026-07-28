import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AllOrdersService {
  private ordersApiUrl = 'https://epicreads.free.nf/php/admin/get_all_orders.php';
  private updateOrderStatusUrl = 'https://epicreads.free.nf/php/admin/update_order_status.php';

  constructor(private http: HttpClient) {}

  getAllOrders(): Observable<any> {
    return this.http.get<any>(this.ordersApiUrl);
  }

  updateOrderStatus(orderId: number, status: string): Observable<any> {
    const body = { order_id: orderId, status: status };
    return this.http.post<any>(this.updateOrderStatusUrl, body);
  }
}