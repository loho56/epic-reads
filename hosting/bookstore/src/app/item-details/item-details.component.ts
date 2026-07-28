import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductDetailsService } from '../services/prodcut-details.service';
import { CartService } from '../services/cart.service';
import { Collection } from '../services/collection.service';

@Component({
  selector: 'app-item-details',
  templateUrl: './item-details.component.html',
  styleUrls: ['./item-details.component.css']
})
export class ItemDetailsComponent implements OnInit {
  book: any = null;
  otherBooksInSeries: any[] = [];
  otherBooksInGenre: any[] = [];
  collections: any[] = [];
  errorMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private productDetailsService: ProductDetailsService,
    private router: Router,
    private cartService: CartService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(paramMap => {
      const bookId = +paramMap.get('bookId')!;
      if (bookId) {
        this.loadBookDetails(bookId);
      }
    });
  }

  loadBookDetails(bookId: number): void {
    this.book = null;
    this.errorMessage = '';

    this.productDetailsService.getProductDetails(bookId).subscribe(
      data => {
        if (data.error) {
          this.errorMessage = data.error;
        } else {
          this.book = data.book;
          this.otherBooksInSeries = data.other_books_in_series;
          this.otherBooksInGenre = data.other_books_in_genre;
          this.collections = data.collections;
        }
      },
      error => {
        this.errorMessage = 'An error occurred while loading book details.';
        console.error('Error:', error);
      }
    );
  }

  viewBooks(collection: Collection): void {
    this.router.navigate([`/collection-books/${collection.collection_id}`]);
  }

  isBookOutOfStock(book: any): boolean {
    return book.copies <= 0;
  }

  isCollectionOutOfStock(collection: Collection): boolean {
    if (!collection.books || collection.books.length === 0) {
      return false; // Assume collection is in stock if no books are listed
    }

    // Check if ANY book in the collection (including the current book) is out of stock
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

  goToItemDetails(bookId: number): void {
    this.router.navigate(['/item-details', bookId]).then(() => {
      window.scrollTo(0, 0);
    });
  }
}