import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-create-sub-admin',
  templateUrl: './create-sub.component.html',
  styleUrls: ['./create-sub.component.css']
})
export class CreateSubComponent {
  username: string = '';
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  role: string = 'sub_admin';
  errorMessage: string = '';
  successMessage: string = '';
  passwordVisible: boolean = false;
  confirmPasswordVisible: boolean = false;

  constructor(private http: HttpClient, private router: Router) {}

  togglePasswordVisibility() {
    this.passwordVisible = !this.passwordVisible;
  }

  toggleConfirmPasswordVisibility() {
    this.confirmPasswordVisible = !this.confirmPasswordVisible;
  }

  createSubAdmin() {
    this.errorMessage = '';
    this.successMessage = '';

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
          this.successMessage = 'Sub-Admin account created successfully!';
          
          // Clear form after successful signup
          this.username = '';
          this.email = '';
          this.password = '';
          this.confirmPassword = '';

          setTimeout(() => {
            this.router.navigate(['/admin-dashboard']);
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
