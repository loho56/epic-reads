import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';  // Use CommonModule instead of BrowserModule
import { AdminRoutingModule } from './admin-routing.module';
import { AdminComponent } from './admin.component';
import { BooksComponent } from './books/books.component';
import { CollectionsComponent } from './collections/collections.component';
import { OrdersComponent } from './orders/orders.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatSliderModule } from '@angular/material/slider';
import { RouterModule } from '@angular/router';
import { CreateSubComponent } from './create-sub/create-sub.component';
import { DeleteUsersComponent } from './delete-users/delete-users.component';

@NgModule({
  declarations: [
    AdminComponent,
    BooksComponent,
    CollectionsComponent,
    OrdersComponent,
    CreateSubComponent,
    DeleteUsersComponent
  ],
  imports: [
    CommonModule,
    AdminRoutingModule,
    MatSliderModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild([
      { path: '', component: AdminComponent }
    ])
  ]
})
export class AdminModule {}
