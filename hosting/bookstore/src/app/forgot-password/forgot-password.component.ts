import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordComponent {
  email: string = '';
  verificationCode: string = '';
  password: string = '';
  confirmPassword: string = '';
  errorMessage: string = '';
  step: number = 1;  // Current step of the process
  passwordVisible: boolean = false;
  confirmPasswordVisible: boolean = false;

  constructor(private http: HttpClient, private router: Router) {}

  sendVerificationCode() {
    this.http.post('https://epicreads.free.nf/php/send_verification_code.php', { email: this.email }).subscribe(
      (response: any) => {
        if (response.status === 'success') {
          alert('A verification code has been sent to your email.');
          this.step = 2;
        } else {
          this.errorMessage = response.message || 'Error sending verification code.';
        }
      },
      (error) => {
        console.error(error);
        this.errorMessage = 'An error occurred while sending the verification code.';
      }
    );
  }

  verifyCode() {
    this.http.post('https://epicreads.free.nf/php/verify_code.php', { email: this.email, code: this.verificationCode }).subscribe(
      (response: any) => {
        if (response.status === 'success') {
          this.step = 3; // Move to the password reset step
        } else {
          this.errorMessage = response.message || 'Invalid code.';
        }
      },
      (error) => {
        console.error(error);
        this.errorMessage = 'An error occurred while verifying the code.';
      }
    );
  }

  resetPassword() {
    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    this.http.post('https://epicreads.free.nf/php/reset_password.php', {
      email: this.email,
      new_password: this.password
    }).subscribe(
      (response: any) => {
        if (response.status === 'success') {
          alert('Your password has been updated.');
          this.router.navigate(['/login']);
        } else {
          this.errorMessage = response.message || 'Error resetting password.';
        }
      },
      (error) => {
        console.error(error);
        this.errorMessage = 'An error occurred while resetting the password.';
      }
    );
  }

  togglePasswordVisibility() {
    this.passwordVisible = !this.passwordVisible;
  }

  toggleConfirmPasswordVisibility() {
    this.confirmPasswordVisible = !this.confirmPasswordVisible;
  }

  goBack() {
    this.router.navigate(['/login']);
  }
}
