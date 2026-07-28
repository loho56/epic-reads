// header.component.ts

import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { CartService } from '../services/cart.service';
import { SearchService } from '../services/search.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit, OnDestroy {
  searchCriteria = 'title';
  searchQuery = '';
  isLoggedIn = false;
  cartItemCount = 0;
  userRole = '';
  cartCountSubscription!: Subscription;

  constructor(
    private router: Router,
    private authService: AuthService,
    private cartService: CartService,
    private searchService: SearchService
  ) {}

  ngOnInit() {
    this.authService.isLoggedIn$.subscribe(status => {
      this.isLoggedIn = status;
    });

    this.authService.userRole$.subscribe(role => {
      this.userRole = role;
    });

    this.cartCountSubscription = this.cartService.getCartItemCount().subscribe(count => {
      this.cartItemCount = count;
    });
  }

  ngOnDestroy(): void {
    if (this.cartCountSubscription) {
      this.cartCountSubscription.unsubscribe();
    }
  }

  performSearch() {
    this.router.navigate(['/searched'], {
      queryParams: { query: this.searchQuery, criteria: this.searchCriteria },
    });
  }
  
  goToLogin() {
    this.router.navigate(['/login']);
  }

  goToSignUp() {
    this.router.navigate(['/signup']);
  }

  goToAccount() {
    if (this.userRole === 'customer') {
      this.router.navigate(['/my-account']);
    } else if (this.userRole === 'admin' || this.userRole === 'sub_admin') {
      this.router.navigate(['/admin']);
    }
  }

  logOut() {
    this.authService.setLoginStatus(false, '');
    this.authService.clearUserDetails();
    this.router.navigate(['/']);
  }  
}
