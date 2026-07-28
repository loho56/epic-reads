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
      }
    });
  }

  goToItemDetails(bookId: number): void {
    this.router.navigate(['/item-details', bookId]);
  }

  addToCart(event: Event, book: any): void {
    event.stopPropagation();
    this.cartService.addToCart(book);
  }
}
