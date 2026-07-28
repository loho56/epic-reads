import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CollectionService, Book, Collection } from '../services/collection.service';
import { CartService } from '../services/cart.service';

@Component({
  selector: 'app-collection-book',
  templateUrl: './collection-book.component.html',
  styleUrls: ['./collection-book.component.css']
})
export class CollectionBookComponent implements OnInit {
  books: Book[] = [];
  selectedCollection: Collection | null = null;
  errorMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private collectionService: CollectionService,
    private router: Router,
    private cartService: CartService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const collectionId = Number(params.get('collectionId'));
      if (collectionId) {
        this.loadCollectionBooks(collectionId);
      }
    });
  }

  loadCollectionBooks(collectionId: number): void {
    this.collectionService.getCollections().subscribe(
      (response) => {
        if (response.success) {
          this.selectedCollection = response.data.find(collection => collection.collection_id === collectionId) || null;
        }
      },
      (error) => {
        this.errorMessage = 'Error loading collection details.';
      }
    );
  
    this.collectionService.getBooksByCollectionId(collectionId).subscribe(
      (response) => {
        if (response.success) {
          this.books = response.data;
        } else {
          this.errorMessage = response.message || 'Failed to load books for this collection.';
        }
      },
      (error) => {
        this.errorMessage = 'Error loading books.';
      }
    );
  }

  // Check if a book is out of stock
  isBookOutOfStock(book: Book): boolean {
    return book.copies <= 0;
  }

  addToCart(book: Book): void {
    if (this.isBookOutOfStock(book)) {
      alert(`${book.title} is out of stock.`);
      return;
    }

    this.cartService.addToCart(book);
    alert(`${book.title} has been added to the cart.`);
  }

  goToItemDetails(bookId: number): void {
    this.router.navigate([`/item-details/${bookId}`]);
  }
}