import { Component, OnInit } from '@angular/core';
import { Collection, Book, CollectionService } from '../services/collection.service';
import { Router } from '@angular/router';
import { CartService } from '../services/cart.service';

@Component({
  selector: 'app-collection',
  templateUrl: './collection.component.html',
  styleUrls: ['./collection.component.css']
})
export class CollectionComponent implements OnInit {
  collections: Collection[] = [];
  books: Book[] = [];
  selectedCollection: Collection | null = null;
  errorMessage: string = '';

  constructor(private collectionService: CollectionService,private router: Router,private cartService: CartService) {}

  ngOnInit(): void {
    this.loadCollections();
  }

  loadCollections(): void {
    this.collectionService.getCollections().subscribe(
      (response) => {
        if (response.success) {
          this.collections = response.data;
        } else {
          this.errorMessage = response.message || 'Failed to load collections.';
        }
      },
      (error) => {
        this.errorMessage = 'Error loading collections.';
      }
    );
  }

  viewBooks(collection: Collection): void {
    this.router.navigate([`/collection-books/${collection.collection_id}`]);
  }
  addToCart(collection: any): void {
    this.cartService.addToCart(collection, true);
    alert(`${collection.collection_name} has been added to the cart.`);
  }
  
}
