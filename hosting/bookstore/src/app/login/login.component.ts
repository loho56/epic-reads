import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { CookieService } from 'ngx-cookie-service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  errorMessage: string = '';
  passwordVisible: boolean = false;
  isLoggedIn = false;

  constructor(
    private http: HttpClient, 
    private router: Router, 
    private authService: AuthService,
    private cookieService: CookieService
  ) {}

  togglePasswordVisibility() {
    this.passwordVisible = !this.passwordVisible;
  }

  login() {
    const loginData = { email: this.email, password: this.password };
  
    this.http.post('https://epicreads.free.nf/php/login.php', loginData).subscribe(
      (response: any) => {
        if (response.success) {
          // Store data in cookies
          const expirationDays = 7; 
          const expirationDate = new Date();
          expirationDate.setDate(expirationDate.getDate() + expirationDays);

          this.cookieService.set('userEmail', this.email, expirationDate, '/');
          if (response.user_id) {
            this.cookieService.set('userId', response.user_id, expirationDate, '/');
          } else {
            console.warn('User ID not returned by the server.');
          }

          this.authService.setLoginStatus(true, response.role);
          this.router.navigate(['/home']);
          alert('Login successful!');
        } else {
          this.errorMessage = response.message || 'Email or password is incorrect.';
        }
      },
      (error) => {
        console.error(error);
        this.errorMessage = 'An error occurred while processing your request.';
      }
    );
  }

  navigateToForgotPassword() {
    this.router.navigate(['/forgot-password']);
  }
}
