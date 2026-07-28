import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private isLoggedInSubject = new BehaviorSubject<boolean>(false);
  private userRoleSubject = new BehaviorSubject<string>('');
  isLoggedIn$ = this.isLoggedInSubject.asObservable();
  userRole$ = this.userRoleSubject.asObservable();  

  constructor(private cookieService: CookieService) {
    const storedStatus = this.cookieService.get('isLoggedIn') === 'true';
    const storedRole = this.cookieService.get('Role') || '';
    this.isLoggedInSubject.next(storedStatus);
    this.userRoleSubject.next(storedRole);
  }

  setLoginStatus(status: boolean, role: string): void {
    const expirationDays = 7;
    const expirationDate = new Date();
    expirationDate.setDate(expirationDate.getDate() + expirationDays);

    this.isLoggedInSubject.next(status);
    this.userRoleSubject.next(role);
    
    this.cookieService.set('isLoggedIn', JSON.stringify(status), expirationDate, '/');
    this.cookieService.set('Role', role, expirationDate, '/');
  }

  getLoginStatus(): boolean {
    return this.isLoggedInSubject.value;
  }

  getUserRole(): string {
    return this.userRoleSubject.value;
  }

  clearUserDetails(): void {
    this.cookieService.delete('userEmail', '/');
    this.cookieService.delete('userId', '/');
    this.cookieService.delete('Role', '/');
    this.cookieService.delete('isLoggedIn', '/');
  }
}
