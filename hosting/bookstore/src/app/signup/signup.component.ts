import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { CookieService } from 'ngx-cookie-service'; // Add CookieService import

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {
  username: string = '';
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  role: string = 'customer';
  errorMessage: string = '';
  passwordVisible: boolean = false;
  confirmPasswordVisible: boolean = false;

  constructor(private http: HttpClient, private router: Router, private authService: AuthService, private cookieService: CookieService) {}

  togglePasswordVisibility() {
    this.passwordVisible = !this.passwordVisible;
  }

  toggleConfirmPasswordVisibility() {
    this.confirmPasswordVisible = !this.confirmPasswordVisible;
  }

  signup() {
    if (!this.username.trim()) {
      this.errorMessage = 'Username cannot be empty.';
      return;
    }
  
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email)) {
      this.errorMessage = 'Please enter a valid email address.';
      return;
    }
  
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
    if (!passwordRegex.test(this.password)) {
      this.errorMessage = 'Password must be at least 8 characters long and include an uppercase letter, a lowercase letter, a number, and a special character.';
      return;
    }
  
    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }
  
    const signupData = { username: this.username, email: this.email, password: this.password, role: this.role };
  
    this.http.post('https://epicreads.free.nf/php/signup.php', signupData).subscribe(
      (response: any) => {
        if (response.success) {
          this.errorMessage = response.message; // Email verification message
  
          setTimeout(() => {
            this.cookieService.set('userEmail', this.email, 30, '/'); // Save to cookies instead of localStorage
            this.router.navigate(['/login']);
          }, 3000);
        } else {
          this.errorMessage = response.message || 'An error occurred during signup.';
        }
      },
      (error) => {
        console.error(error);
        this.errorMessage = 'An error occurred while processing your request.';
      }
    );
  }
}
