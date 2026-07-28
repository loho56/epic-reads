import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CartService } from '../services/cart.service';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css'],
})
export class CartComponent implements OnInit {
  cartItems: any[] = [];

  constructor(private cartService: CartService, private router: Router) {}

  ngOnInit(): void {
    this.cartItems = this.cartService.getCartItems();
  }

  removeFromCart(itemId: number, isCollection: boolean = false): void {
    this.cartService.removeFromCart(itemId, isCollection);
    this.cartItems = this.cartService.getCartItems();
  }
  

  updateQuantity(itemId: number, quantity: number, isCollection: boolean = false): void {
    if (quantity <= 0) {
      this.removeFromCart(itemId, isCollection);
    } else {
      this.cartService.updateQuantity(itemId, quantity, isCollection);
    }
    this.cartItems = this.cartService.getCartItems();
  }
  

  clearCart(): void {
    this.cartService.clearCart();
    this.cartItems = [];
  }

  getTotalPrice(): number {
    return this.cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  }

  getTotalItems(): number {
    return this.cartItems.reduce((total, item) => total + item.quantity, 0);
  }

  goToCheckout(): void {
    this.router.navigate(['/checkout']);
  }
}
