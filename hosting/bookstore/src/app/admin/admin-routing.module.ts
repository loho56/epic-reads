import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminComponent } from './admin.component';
import { BooksComponent } from './books/books.component';
import { CollectionsComponent } from './collections/collections.component';
import { OrdersComponent } from './orders/orders.component';
import { CreateSubComponent } from './create-sub/create-sub.component';
import { DeleteUsersComponent } from './delete-users/delete-users.component';
import { adminGuard } from '../guards/admin.guard';
import { subAdminGuard } from '../guards/sub-admin.guard';

const routes: Routes = [
  { 
    path: '', 
    component: AdminComponent, 
    children: [
      { path: 'books', component: BooksComponent ,canActivate: [subAdminGuard] },
      { path: '', redirectTo: 'books', pathMatch: 'full'},
      { path: 'deleteUser', component: DeleteUsersComponent ,canActivate: [adminGuard] },
      { path: 'orders', component: OrdersComponent ,canActivate: [subAdminGuard] },
      { path: 'collections', component: CollectionsComponent ,canActivate: [subAdminGuard] },
      { path: 'sub', component: CreateSubComponent ,canActivate: [adminGuard] }
    ]
  },
];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
