import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CookieService } from 'ngx-cookie-service';  // Added for cookie handling

@Component({
  selector: 'app-my-account',
  templateUrl: './my-account.component.html',
  styleUrls: ['./my-account.component.css'],
})
export class MyAccountComponent implements OnInit {
  user: any = { user_name: '', email: '' };
  currentSection = '';
  recentOrders: any[] = [];
  allOrders: any[] = [];
  selectedOrder: any = null;
  orderDetails: any[] = [];
  changeEmail = false;
  changePassword = false;
  currentPassword = '';
  newPassword = '';
  confirmNewPassword = '';
  isSaveDisabled = true;
  initialData: any = {};
  passwordVisible = false;
  newPasswordVisible = false;
  confirmPasswordVisible = false;

  constructor(
    private http: HttpClient,
    private cookieService: CookieService  // Injected cookie service
  ) {}

  ngOnInit() {
    this.currentSection = 'dashboard';
    this.fetchUserData();
    this.fetchRecentOrders();
    this.fetchAllOrders();
  }

  fetchUserData() {
    const email = this.cookieService.get('userEmail');  // Get user email from cookies
    if (email) {
      this.http.post('https://epicreads.free.nf/php/get_user.php', { email }).subscribe(
        (response: any) => {
          console.log('User Data Response:', response);
          if (response.success) {
            this.user = response.user;
            this.initialData = { ...this.user };
          }
        },
        (error) => console.error('Error fetching user data:', error)
      );
    } else {
      console.warn('userEmail is missing in cookies');
    }
  }

  fetchRecentOrders() {
    const userId = this.cookieService.get('userId');  // Get userId from cookies
    if (userId) {
      this.http.post('https://epicreads.free.nf/php/get_orders.php', { user_id: userId }).subscribe(
        (response: any) => {
          if (response.success) {
            this.recentOrders = response.orders.slice(-5);
          }
        },
        (error) => console.error('Fetch Recent Orders Error:', error)
      );
    }
  }

  fetchAllOrders() {
    const userId = this.cookieService.get('userId');  // Get userId from cookies
    if (userId) {
      this.http.post('https://epicreads.free.nf/php/get_orders.php', { user_id: userId }).subscribe(
        (response: any) => {
          if (response.success) {
            this.allOrders = response.orders;
          }
        },
        (error) => console.error('Fetch All Orders Error:', error)
      );
    }
  }

  showSection(section: string, options: { changePassword?: boolean } = {}) {
    this.currentSection = section;

    if (options.changePassword) {
      this.changePassword = true;
    }

    if (section === 'orderDetails') {
      this.fetchOrderDetails();
    }
  }

  onInputChange() {
    const hasChanges =
      this.user.user_name !== this.initialData.user_name ||
      (this.changeEmail && this.user.email !== this.initialData.email) ||
      (this.changePassword &&
        (this.currentPassword !== '' || this.newPassword !== '' || this.confirmNewPassword !== ''));

    this.isSaveDisabled = !hasChanges;
  }

  saveChanges() {
    const previousEmail = this.cookieService.get('userEmail');  // Get previous email from cookies
    const data = {
      user: this.user,
      previousEmail: previousEmail,
      changeEmail: this.changeEmail,
      changePassword: this.changePassword,
      currentPassword: this.currentPassword,
      newPassword: this.newPassword,
      confirmNewPassword: this.confirmNewPassword,
    };
    console.log('Saving Changes:', data);

    this.http.post('https://epicreads.free.nf/php/update_user.php', data).subscribe(
      (response: any) => {
        console.log('Save Changes Response:', response);
        if (response.success) {
          if (this.changeEmail) {
            this.cookieService.set('userEmail', this.user.email);  // Update email in cookies
          }
          this.initialData = { ...this.user };
          this.isSaveDisabled = true;
          alert('Changes saved successfully!');
        } else {
          alert(response.message);
        }
      },
      (error) => console.error('Save Changes Error:', error)
    );
  }

  viewOrder(order: any) {
    this.selectedOrder = order;
    this.currentSection = 'orderDetails';
    this.fetchOrderDetails();
  }

  fetchOrderDetails() {
    const products = this.selectedOrder.products.split(',').map((item: string) => {
      const [type, id, quantity] = item.split(':');
      return { type, id: parseInt(id, 10), quantity: parseInt(quantity, 10) };
    });
    console.log('Products to fetch:', products);

    this.http.post('https://epicreads.free.nf/php/get_order_products.php', { products }).subscribe(
      (response: any) => {
        console.log('Order Details API Response:', response);
        if (response.success) {
          this.orderDetails = response.products.map((product: any, index: number) => ({
            title: product.collection_name || product.title,
            price: product.price,
            quantity: products[index].quantity,
            totalPrice: product.price * products[index].quantity,
          }));          
          console.log('Order Details:', this.orderDetails);
        }
      },
      (error) => {
        console.error('Fetch Order Details Error:', error);
        alert("Error fetching order details: " + error.message);
      }
    );
  }

  togglePasswordVisibility() {
    this.passwordVisible = !this.passwordVisible;
  }

  toggleNewPasswordVisibility() {
    this.newPasswordVisible = !this.newPasswordVisible;
  }

  toggleConfirmPasswordVisibility() {
    this.confirmPasswordVisible = !this.confirmPasswordVisible;
  }
}
