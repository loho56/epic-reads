import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Book {
  book_id: number;
  title: string;
  author: string;
  genre: string;
  serie: string;
  image_url: string;
  pages: number;
  copies: number;
  price: number;
}

export interface Collection {
  collection_id: number;
  collection_name: string;
  image_url: string;
  products: string;
  price: number;
}

export interface CollectionResponse {
  success: boolean;
  data: Collection[];
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CollectionService {
  private apiUrl = 'http://localhost/project/admin';

  constructor(private http: HttpClient) {}

  getCollections(): Observable<CollectionResponse> {
    return this.http.get<CollectionResponse>(`${this.apiUrl}/getCollections.php`);
  }

  getBooksByCollectionId(collectionId: number): Observable<{ success: boolean, data: Book[], message?: string }> {
    return this.http.get<{ success: boolean, data: Book[], message?: string }>(
      `${this.apiUrl}/getBooksByIds.php?collection_id=${collectionId}`
    );
  }
  

  addCollection(collection: Collection): Observable<any> {
    return this.http.post(`${this.apiUrl}/addCollection.php`, collection);
  }

  editCollection(id: number, collection: Collection): Observable<any> {
    const payload = { ...collection, collection_id: id };
    return this.http.post(`${this.apiUrl}/editCollection.php`, payload);
  }

  deleteCollection(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/deleteCollection.php?id=${id}`);
  }
}
