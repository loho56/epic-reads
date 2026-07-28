import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LocationDetailsService {
  private locationApiUrl = 'https://epicreads.free.nf/php/admin/get_location.php';

  constructor(private http: HttpClient) {}

  getLocation(userId: number): Observable<any> {
    return this.http.get<any>(`${this.locationApiUrl}?user_id=${userId}`);
  }
}
