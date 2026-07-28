import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SearchService } from '../services/search.service';
import { CartService } from '../services/cart.service';

@Component({
  selector: 'app-searched',
  templateUrl: './searched.component.html',
  styleUrls: ['./searched.component.css']
})
export class SearchedComponent implements OnInit {
  results: any[] = [];

  constructor(
    private route: ActivatedRoute,
    private searchService: SearchService,
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const query = params['query'];
      const criteria = params['criteria'];
  
      if (query && criteria) {
        this.searchService.getSearchResults(query, criteria).subscribe(data => {
          this.results = data;
        });
      } else if (query === '') {
        // If the query is an empty string, fetch all books
        this.searchService.getAllBooks().subscribe(data => {
          this.results = data;
        });
      }
    });
  }

  // Check if a book is out of stock
  isBookOutOfStock(book: any): boolean {
    return book.copies <= 0;
  }

  addToCart(event: Event, book: any): void {
    event.stopPropagation();

    if (this.isBookOutOfStock(book)) {
      alert(`${book.title} is out of stock.`);
      return;
    }

    this.cartService.addToCart(book);
    alert(`${book.title} has been added to the cart.`);
  }

  goToItemDetails(bookId: number): void {
    this.router.navigate(['/item-details', bookId]);
  }
}