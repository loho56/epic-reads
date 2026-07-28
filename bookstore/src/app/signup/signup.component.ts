import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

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

  constructor(private http: HttpClient, private router: Router, private authService: AuthService) {}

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
  
    this.http.post('http://localhost/project/signup.php', signupData).subscribe(
      (response: any) => {
        if (response.success) {
          this.errorMessage = response.message; // Email verification message
  
          setTimeout(() => {
            localStorage.setItem('userEmail', this.email);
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
