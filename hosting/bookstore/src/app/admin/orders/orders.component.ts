import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AllOrdersService } from '../../services/get-all-orders.service';
import { LocationDetailsService } from '../../services/location-details.service';
import { AdminProductsService } from '../../services/admin-products.service';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.css'],
})
export class OrdersComponent implements OnInit {
  allOrders: any[] = [];
  locationDetails: any;
  orderProducts: any[] = [];
  selectedOrder: any = null;
  currentSection: string = 'orders'; // Track current section ('orders', 'orderDetails')
  orderDetails: any[] = []; // Stores detailed products info for an order

  constructor(
    private http: HttpClient,
    private allOrdersService: AllOrdersService,
    private locationDetailsService: LocationDetailsService,
    private adminProductsService: AdminProductsService
  ) {}

  ngOnInit() {
    this.fetchAllOrders();
  }

  fetchAllOrders() {
    this.allOrdersService.getAllOrders().subscribe(
      (response) => {
        this.allOrders = response.orders || [];
      },
      (error) => {
        console.error('Error fetching orders:', error);
      }
    );
  }

  updateOrderStatus(order: any) {
    console.log('Order to update:', order);
    this.allOrdersService.updateOrderStatus(order.order_id, order.status).subscribe(
      (response) => {
        console.log('Order status updated:', response);
        if (response.status === 'canceled') {
          alert(response.message); // Show alert if status was changed to 'canceled'
        } else {
          alert('Order status updated successfully.'); // Show success alert
        }
        this.fetchAllOrders(); // Refresh the orders list
      },
      (error) => {
        console.error('Error updating order status:', error);
        alert('Failed to update order status: ' + error.message);
      }
    );
  }

  showLocation(order: any) {
    this.locationDetailsService.getLocation(order.user_id).subscribe(
      (response) => {
        if (response && response.city) {
          this.locationDetails = response;
        } else {
          alert('Location details not available.');
        }
      },
      (error) => {
        console.error('Error fetching location:', error);
        alert('Failed to fetch location details.');
      }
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
}