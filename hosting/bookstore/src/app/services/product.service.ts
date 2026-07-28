import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product } from './product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  constructor(private http: HttpClient) { }

  getProductsByGenre(genre: string, limit: number = 0): Observable<any[]> {
    const url = `https://epicreads.free.nf/php/getProducts.php?genre=${genre}&limit=${limit}`;
    return this.http.get<any[]>(url);
  }
  
  getAllProducts(): Observable<{ products: Product[]; genres: string[]; authors: string[]; series: string[] }> {
    return this.http.get<{ products: Product[]; genres: string[]; authors: string[]; series: string[] }>('https://epicreads.free.nf/php/getAll.php');
  }
  
  
  
}
