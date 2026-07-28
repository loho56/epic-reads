import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LocationService {
  private apiUrl = 'https://epicreads.free.nf/php/';

  constructor(private http: HttpClient) {}

  getUserLocations(userId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/getUserLocations.php?user_id=${userId}`);
  }

  createUserLocation(locationData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/createUserLocation.php`, locationData);
  }
}
