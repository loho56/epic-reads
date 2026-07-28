import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Product } from '../services/product.model';
import { CartService } from '../services/cart.service';
import { ProductService } from '../services/product.service';

@Component({
  selector: 'app-all-items',
  templateUrl: './all-items.component.html',
  styleUrls: ['./all-items.component.css'],
})
export class AllItemsComponent implements OnInit {
  products: Product[] = [];
  originalProducts: Product[] = [];
  filteredProducts: Product[] = [];
  genres: string[] = [];
  authors: string[] = [];
  filteredAuthors: string[] = [];
  filteredSeries: string[] = [];
  seriesList: string[] = [];
  selectedGenres: string[] = [];
  selectedAuthors: string[] = [];
  selectedSeries: string[] = [];
  minPrice: number = 0;
  maxPrice: number = 1000;
  priceRange: { min: number; max: number } = { min: 0, max: 1000 };

  selectedFilter: string = 'featured';
  isFilterOverlayVisible: boolean = false;

  isGenreVisible: boolean = false;
  isAuthorVisible: boolean = false;
  isSeriesVisible: boolean = false;

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const genreFromQuery = params['genre'];
      if (genreFromQuery) {
        this.selectedGenres = [genreFromQuery];
        this.applyFilters();
      }
    });
  
    this.productService
      .getAllProducts()
      .subscribe(
        (data: {
          products: Product[];
          genres: string[];
          authors: string[];
          series: string[];
        }) => {
          this.products = data.products;
          this.originalProducts = [...data.products];
          this.filteredProducts = [...data.products];
  
          this.genres = data.genres;
          this.authors = data.authors;
          this.seriesList = data.series;
  
          this.filteredAuthors = this.authors;
          this.filteredSeries = this.seriesList;
  
          const prices = this.products.map(product =>
            typeof product.price === 'string' ? parseFloat(product.price) : product.price
          );
  
          this.minPrice = Math.min(...prices);
          this.maxPrice = Math.max(...prices);
  
          this.priceRange = { min: this.minPrice, max: this.maxPrice };
          
          this.applyFilters();
        }
      );
  }
  

  toggleFilterOverlay(): void {
    this.isFilterOverlayVisible = !this.isFilterOverlayVisible;
  }

  selectFilter(filter: string): void {
    this.selectedFilter = filter;
    this.applySorting();
  }

  toggleGenreFilter(genre: string): void {
    this.toggleFilterSelection(genre, this.selectedGenres);
    this.applyFilters();
  }

  toggleAuthorFilter(author: string): void {
    this.toggleFilterSelection(author, this.selectedAuthors);
    this.applyFilters();
  }

  toggleSeriesFilter(series: string): void {
    this.toggleFilterSelection(series, this.selectedSeries);
    this.applyFilters();
  }

  toggleFilterSelection(item: string, selection: string[]): void {
    const index = selection.indexOf(item);
    if (index === -1) {
      selection.push(item);
    } else {
      selection.splice(index, 1);
    }
  }

  applyFilters(): void {
    this.filteredProducts = this.products.filter((product) => {
      const productPrice =
        typeof product.price === 'string'
          ? parseFloat(product.price)
          : product.price;
      const matchesGenre =
        this.selectedGenres.length === 0 ||
        this.selectedGenres.includes(product.genre);
      const matchesAuthor =
        this.selectedAuthors.length === 0 ||
        this.selectedAuthors.includes(product.author);
      const matchesSeries =
        this.selectedSeries.length === 0 ||
        this.selectedSeries.includes(product.serie);
      const matchesPrice =
        productPrice >= this.priceRange.min && productPrice <= this.priceRange.max;

      return matchesGenre && matchesAuthor && matchesSeries && matchesPrice;
    });
  }
  
  
  
  applySorting(): void {
    switch (this.selectedFilter) {
      case 'price_asc':
        this.filteredProducts.sort((a, b) => {
          const priceA = typeof a.price === 'string' ? parseFloat(a.price) : a.price;
          const priceB = typeof b.price === 'string' ? parseFloat(b.price) : b.price;
          return priceA - priceB;
        });
        break;
  
      case 'price_desc':
        this.filteredProducts.sort((a, b) => {
          const priceA = typeof a.price === 'string' ? parseFloat(a.price) : a.price;
          const priceB = typeof b.price === 'string' ? parseFloat(b.price) : b.price;
          return priceB - priceA;
        });
        break;
  
      case 'alphabetical_asc':
        this.filteredProducts.sort((a, b) => a.title.localeCompare(b.title));
        break;
  
      case 'alphabetical_desc':
        this.filteredProducts.sort((a, b) => b.title.localeCompare(a.title));
        break;
  
      case 'featured':
        this.filteredProducts = [...this.originalProducts];
        break;
  
      default:
        break;
    }
  }
  

  resetFilters(): void {
    this.selectedGenres = [];
    this.selectedAuthors = [];
    this.selectedSeries = [];
    
    this.priceRange = { min: this.minPrice, max: this.maxPrice };
    
    this.applyFilters();
  }

  
  goToItemDetails(bookId: number): void {
    if (bookId !== undefined && bookId !== null) {
      this.router.navigate(['/item-details', +bookId]);
    }
  }

  isBookOutOfStock(product: Product): boolean {
    return product.copies <= 0;
  }

  addToCart(product: Product): void {
    if (this.isBookOutOfStock(product)) {
      alert(`${product.title} is out of stock.`);
      return;
    }

    this.cartService.addToCart(product);
    alert(`${product.title} has been added to the cart.`);
  }

  convertToNumber(value: any): number {
    return Number(value);
  }

  toggleOption(option: string): void {
    if (option === 'genre') {
      this.isGenreVisible = !this.isGenreVisible;
    } else if (option === 'author') {
      this.isAuthorVisible = !this.isAuthorVisible;
    } else if (option === 'series') {
      this.isSeriesVisible = !this.isSeriesVisible;
    }
  }

  onRangeChange(): void {
    this.priceRange.min = Math.max(this.minPrice, this.priceRange.min);
    this.priceRange.max = Math.min(this.maxPrice, this.priceRange.max);
    this.applyFilters();
  }

  onMinPriceChange(): void {
    if (this.priceRange.min > this.priceRange.max) {
      this.priceRange.min = this.priceRange.max;
    }
    this.priceRange.min = Math.max(this.minPrice, this.priceRange.min);
    this.applyFilters();
  }

  onMaxPriceChange(): void {
    if (this.priceRange.max < this.priceRange.min) {
      this.priceRange.max = this.priceRange.min;
    }
    this.priceRange.max = Math.min(this.maxPrice, this.priceRange.max);
    this.applyFilters();
  }
}
