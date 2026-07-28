import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductDetailsService } from '../services/prodcut-details.service';
import { CartService } from '../services/cart.service';

@Component({
  selector: 'app-item-details',
  templateUrl: './item-details.component.html',
  styleUrls: ['./item-details.component.css']
})
export class ItemDetailsComponent implements OnInit {
  book: any = null;
  otherBooksInSeries: any[] = [];
  otherBooksInGenre: any[] = [];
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
        }
      },
      error => {
        this.errorMessage = 'An error occurred while loading book details.';
        console.error('Error:', error);
      }
    );
  }

  addToCart(product: any): void {
    this.cartService.addToCart(product);
    alert(`${product.title} has been added to the cart.`);
  }

  goToItemDetails(bookId: number): void {
    this.router.navigate(['/item-details', bookId]).then(() => {
      window.scrollTo(0, 0);
    });
  }
  
}
