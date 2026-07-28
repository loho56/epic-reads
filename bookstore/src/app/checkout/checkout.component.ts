import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { CartService } from '../services/cart.service';
import { LocationService } from '../services/location.service';
import { OrderService } from '../services/order.service';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.css'],
})
export class CheckoutComponent implements OnInit {
  deliveryLocation: string = '';
  selectedDeliveryMethod: string = 'Home Delivery';
  selectedPaymentMethod: string = '';
  totalPrice: number = 0;
  cartItems: any[] = [];
  userId: number | null = null;
  userLocations: any[] = [];
  selectedLocationId: number | null = null;
  showModal: boolean = false;

  newAddress = {
    firstName: '',
    lastName: '',
    address: '',
    city: '',
    state: '',
    phoneNumber: '',
  };

  constructor(
    private authService: AuthService,
    private cartService: CartService,
    private orderService: OrderService,
    private locationService: LocationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.authService.getLoginStatus()) {
      alert('You must be logged in to proceed to checkout.');
      this.router.navigate(['/login']);
      return;
    }

    this.userId = JSON.parse(localStorage.getItem('userId') || 'null');
    if (!this.userId) {
      alert('User ID not found. Please log in again.');
      this.authService.setLoginStatus(false,'');
      this.router.navigate(['/login']);
      return;
    }

    this.locationService.getUserLocations(this.userId).subscribe(
      (locations) => {
        this.userLocations = locations;
      },
      (error) => {
        console.error('Error fetching locations:', error);
      }
    );

    this.cartItems = this.cartService.getCartItems();
    this.totalPrice = this.cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  }

  makeOrder(): void {
    if (!this.selectedLocationId) {
      alert('Please select a delivery address.');
      return;
    }
  
    if (!this.selectedPaymentMethod) {
      alert('Please select a payment method.');
      return;
    }
  
    const orderNumber = Math.floor(100000 + Math.random() * 900000);
  
    const products = this.cartItems
      .map((item) => {
        if (item.isCollection) {
          console.log('Collection item:', item);  // Debugging log
          return `collection:${item.collection_id}:${item.quantity}`;
        } else {
          console.log('Book item:', item);  // Debugging log
          return `book:${item.book_id}:${item.quantity}`;
        }
      })
      .join(',');
  
    const orderDate = new Date().toISOString().split('T')[0];
  
    const order = {
      user_id: this.userId,
      command_number: orderNumber,
      total_price: this.totalPrice,
      products,
      status: 'confirming',
      payment_method: this.selectedPaymentMethod,
      location_id: this.selectedLocationId,
      order_date: orderDate,
      delivery_method: this.selectedDeliveryMethod, // Add this line
  };
  
    this.orderService.saveOrder(order).subscribe(
      (response) => {
        if (response.success) {
          alert('Order placed successfully!');
          this.cartService.clearCart();
          this.router.navigate(['/orders']);
        } else {
          alert('Failed to place order: ' + response.message);
        }
      },
      (error) => {
        console.error('Error placing order:', error);
        alert('An error occurred while placing your order. Please try again.');
      }
    );
    
    // Send order email
    this.orderService.sendOrderEmail(order).subscribe(response => {
      console.log('Order email sent!', response);
    }, error => {
      console.error('Error sending email:', error);
    });
    this.orderService.sendAdminEmail(order).subscribe(response => {
      console.log('Order email sent to admin!', response);
    }, error => {
      console.error('Error sending email to admin:', error);
    });
  }
  
  
  

  openNewAddressForm(): void {
    this.showModal = true;
  }

  closeNewAddressForm(): void {
    this.showModal = false;
    this.resetNewAddressForm();
  }

  addNewAddress(): void {
    if (!this.userId) {
      alert('You must be logged in to save a new address.');
      return;
    }

    const newLocation = {
      user_id: this.userId,
      first_name: this.newAddress.firstName,
      last_name: this.newAddress.lastName,
      address: this.newAddress.address,
      city: this.newAddress.city,
      state: this.newAddress.state,
      phone_number: this.newAddress.phoneNumber,
    };

    this.locationService.createUserLocation(newLocation).subscribe(
      (response) => {
        if (response.success) {
          alert('Address added successfully!');
          this.userLocations.push(response.location);
          this.closeNewAddressForm();
        } else {
          alert('Failed to add address: ' + response.message);
        }
      },
      (error) => {
        console.error('Error adding address:', error);
        alert('An error occurred while adding the address. Please try again.');
      }
    );
  }

  resetNewAddressForm(): void {
    this.newAddress = {
      firstName: '',
      lastName: '',
      address: '',
      city: '',
      state: '',
      phoneNumber: '',
    };
  }

  selectLocation(location: any): void {
    this.selectedLocationId = location.location_id;
    console.log('Selected location:', location);
  }
}
