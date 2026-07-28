import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private cartKey = 'shopping_cart';
  private cartItems: any[] = [];
  private cartItemCountSubject: BehaviorSubject<number> = new BehaviorSubject<number>(0);

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private cookieService: CookieService
  ) {
    if (isPlatformBrowser(this.platformId)) {
      this.cartItems = this.getCartFromCookies();
      this.updateCartItemCount();
    }
  }

  private saveCartToCookies(): void {
    if (isPlatformBrowser(this.platformId)) {
      const expirationDays = 30;
      const expirationDate = new Date();
      expirationDate.setDate(expirationDate.getDate() + expirationDays);

      this.cookieService.set(this.cartKey, JSON.stringify(this.cartItems), expirationDate, '/');
      this.updateCartItemCount();
    }
  }

  private getCartFromCookies(): any[] {
    if (isPlatformBrowser(this.platformId)) {
      try {
        const cart = this.cookieService.get(this.cartKey);
        return cart ? JSON.parse(cart) : [];
      } catch (error) {
        console.error('Error accessing cookies:', error);
        return [];
      }
    } else {
      console.warn('Cookies are not available on the server side.');
      return [];
    }
  }

  private updateCartItemCount(): void {
    const itemCount = this.cartItems.reduce((count, item) => count + item.quantity, 0);
    this.cartItemCountSubject.next(itemCount);
  }

  getCartItems(): any[] {
    return this.cartItems;
  }

  addToCart(product: any, isCollection: boolean = false): void {
    console.log('Adding product to cart:', product);

    if (isCollection) {
      const existingCollection = this.cartItems.find(item => item.collection_id === product.collection_id);
      if (existingCollection) {
        existingCollection.quantity++;
      } else {
        this.cartItems.push({ ...product, quantity: 1, isCollection: true });
      }
    } else {
      const existingItem = this.cartItems.find(item => item.book_id === product.book_id);
      if (existingItem) {
        existingItem.quantity++;
      } else {
        this.cartItems.push({ ...product, quantity: 1, isCollection: false });
      }
    }

    this.saveCartToCookies();
  }

  removeFromCart(itemId: number, isCollection: boolean = false): void {
    if (isCollection) {
      this.cartItems = this.cartItems.filter(item => item.collection_id !== itemId);
    } else {
      this.cartItems = this.cartItems.filter(item => item.book_id !== itemId);
    }
    this.saveCartToCookies();
    this.updateCartItemCount();
  }

  updateQuantity(itemId: number, quantity: number, isCollection: boolean = false): void {
    let item;

    if (isCollection) {
      item = this.cartItems.find(item => item.collection_id === itemId);
    } else {
      item = this.cartItems.find(item => item.book_id === itemId);
    }

    if (item) {
      item.quantity = quantity;
      this.saveCartToCookies();
      this.updateCartItemCount();
    }
  }

  clearCart(): void {
    this.cartItems = [];
    this.cookieService.delete(this.cartKey, '/');
    this.updateCartItemCount();
  }

  getCartItemCount(): BehaviorSubject<number> {
    return this.cartItemCountSubject;
  }
}
