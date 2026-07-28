import { Injectable, Inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { DOCUMENT } from '@angular/common';
import { CookieService } from 'ngx-cookie-service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private isLoggedInSubject = new BehaviorSubject<boolean>(false);
  private userRoleSubject = new BehaviorSubject<string>('');
  isLoggedIn$ = this.isLoggedInSubject.asObservable();
  userRole$ = this.userRoleSubject.asObservable();  

  constructor(
    @Inject(DOCUMENT) private document: Document,
    private cookieService: CookieService
  ) {
    const storedStatus = this.cookieService.get('isLoggedIn') === 'true';
    const storedRole = this.cookieService.get('Role') || '';
    this.isLoggedInSubject.next(storedStatus);
    this.userRoleSubject.next(storedRole);
  }

  setLoginStatus(status: boolean, role: string): void {
    this.isLoggedInSubject.next(status);
    this.userRoleSubject.next(role);
    
    const expirationDays = 7; // Cookie will expire in 7 days
    const expirationDate = new Date();
    expirationDate.setDate(expirationDate.getDate() + expirationDays);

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
    this.cookieService.delete('isLoggedIn', '/');
    this.cookieService.delete('Role', '/');
  }
}
