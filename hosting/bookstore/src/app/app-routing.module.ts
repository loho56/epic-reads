import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { SignupComponent } from './signup/signup.component';
import { HomeComponent } from './home/home.component';
import { AllItemsComponent } from './all-items/all-items.component';
import { CartComponent } from './cart/cart.component';
import { ItemCardComponent } from './item-card/item-card.component';
import { ItemDetailsComponent } from './item-details/item-details.component';
import { SearchedComponent } from './searched/searched.component';
import { MyAccountComponent } from './my-account/my-account.component';
import { CheckoutComponent } from './checkout/checkout.component';
import { CollectionComponent } from './collection/collection.component';
import { CollectionBookComponent } from './collection-book/collection-book.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  { path: '', component: HomeComponent },
  { path: 'all-items', component: AllItemsComponent },
  { path: 'cart', component: CartComponent },
  { path: 'all-items', component: ItemCardComponent },
  { path: 'item-details/:bookId', component: ItemDetailsComponent },
  { path: 'item-details/:bookId', component: ItemDetailsComponent },
  { path: 'searched', component: SearchedComponent },
  { path: 'my-account', component: MyAccountComponent },
  { path: 'checkout', component: CheckoutComponent },
  { path: 'collection', component: CollectionComponent},
  { path: 'admin', loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule) },
  { path: 'collection-books/:collectionId', component: CollectionBookComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: '**', redirectTo: '', pathMatch: 'full' }
];


@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
