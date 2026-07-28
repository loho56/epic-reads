import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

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

  constructor(private http: HttpClient, private router: Router, private authService: AuthService) {}

  togglePasswordVisibility() {
    this.passwordVisible = !this.passwordVisible;
  }

  login() {
    const loginData = { email: this.email, password: this.password };
  
    this.http.post('http://localhost/project/login.php', loginData).subscribe(
      (response: any) => {
        if (response.success) {
          localStorage.setItem('userEmail', this.email);
          if (response.user_id) {
            localStorage.setItem('userId', response.user_id);
          } else {
            console.warn('User ID not returned by the server.');
          }
  
          this.router.navigate(['/home']);
          alert('Login successful!');
          this.authService.setLoginStatus(true, response.role);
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
