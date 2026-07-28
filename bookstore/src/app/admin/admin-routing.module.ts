import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminComponent } from './admin.component';
import { BooksComponent } from './books/books.component';
import { CollectionsComponent } from './collections/collections.component';
import { OrdersComponent } from './orders/orders.component';
import { CreateSubComponent } from './create-sub/create-sub.component';
import path from 'path';
import { DeleteUsersComponent } from './delete-users/delete-users.component';

const routes: Routes = [
  { path: '', component: AdminComponent, children: [
    { path: 'books', component: BooksComponent },
    { path: '', redirectTo: 'books', pathMatch: 'full' },
    {path:'deleteUser', component: DeleteUsersComponent},
    { path: 'orders', component: OrdersComponent },
    { path: 'collections', component: CollectionsComponent },
    { path: 'sub', component: CreateSubComponent}
  ]},
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
