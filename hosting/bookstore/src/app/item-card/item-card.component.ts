import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ProductService } from '../services/product.service';
import { CartService } from '../services/cart.service';
import { Collection, CollectionService } from '../services/collection.service';

@Component({
  selector: 'app-item-card',
  templateUrl: './item-card.component.html',
  styleUrls: ['./item-card.component.css']
})
export class ItemCardComponent implements OnInit {
  collections: Collection[] = [];
  genres: string[] = ['fantasy', 'science fiction', 'mystery'];
  productsByGenre: { [key: string]: any[] } = {};

  constructor(
    private productService: ProductService,
    private router: Router,
    private cartService: CartService,
    private collectionService: CollectionService
  ) {}

  ngOnInit(): void {
    this.genres.forEach((genre) => {
      this.productService.getProductsByGenre(genre, 4).subscribe((data) => {
        this.productsByGenre[genre] = data;
      });
    });
    this.loadCollections();
  }

  loadCollections(): void {
    this.collectionService.getCollections().subscribe(
      (response) => {
        if (response.success) {
          this.collections = response.data.slice(0, 4);
        }
      },
      (error) => {
        console.error('Error loading collections', error);
      }
    );
  }

  viewBooks(collection: Collection): void {
    this.router.navigate([`/collection-books/${collection.collection_id}`]);
  }

  goToItemDetails(bookId: number): void {
    this.router.navigate(['/item-details', bookId]);
  }

  goToAllItems(genre?: string): void {
    if (genre) {
      this.router.navigate(['/all-items'], { queryParams: { genre } });
    } else {
      this.router.navigate(['/all-items']);
    }
  }

  goToAllcollections(): void {
    this.router.navigate(['/collection']);
  }

  // Check if a book is out of stock
  isBookOutOfStock(book: any): boolean {
    return book.copies <= 0;
  }

  // Check if a collection is out of stock
  isCollectionOutOfStock(collection: Collection): boolean {
    // A collection is out of stock if any of its books are out of stock
    return collection.books.some(book => book.copies <= 0);
  }

  addToCart(item: any, isCollection: boolean): void {
    if (isCollection && this.isCollectionOutOfStock(item)) {
      alert(`${item.collection_name} collection is out of stock.`);
      return;
    } else if (!isCollection && this.isBookOutOfStock(item)) {
      alert(`${item.title} is out of stock.`);
      return;
    }

    if (isCollection) {
      this.cartService.addToCart(item, true);
      alert(`${item.collection_name} collection has been added to the cart.`);
    } else {
      this.cartService.addToCart(item, false);
      alert(`${item.title} has been added to the cart.`);
    }
  }
}