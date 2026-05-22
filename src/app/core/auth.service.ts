import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, map, catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface UserProfile {
  id: string;
  email: string;
  role: string;
  is_active: boolean;
  doctor_profile?: {
    specialty: string;
    license_number: string;
  };
  patient_profile?: {
    date_of_birth: string;
    phone_number: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  
  private userSubject = new BehaviorSubject<UserProfile | null>(null);
  public currentUser$ = this.userSubject.asObservable();

  constructor() {
    console.log('AuthService constructor called');
    this.restoreUser();
  }

  public get currentUserValue(): UserProfile | null {
    return this.userSubject.value;
  }

  public get token(): string | null {
    const token = localStorage.getItem('access_token');
    console.log('[AuthService.token getter] Getting token from localStorage:', token ? `EXISTS (${token.substring(0, 20)}...)` : 'NULL');
    console.trace('Token getter called from:');
    return token;
  }

  public get refreshTokenValue(): string | null {
    const refreshToken = localStorage.getItem('refresh_token');
    console.log('[AuthService.refreshTokenValue getter] Getting refresh token from localStorage:', refreshToken ? 'EXISTS' : 'NULL');
    return refreshToken;
  }

  login(email: string, password: string): Observable<TokenResponse> {
    console.log('[AuthService.login] Logging in with email:', email);
    const payload = new HttpParams()
      .set('username', email)
      .set('password', password);

    const headers = new HttpHeaders().set(
      'Content-Type',
      'application/x-www-form-urlencoded'
    );

    return this.http.post<TokenResponse>(
      `${environment.apiUrl}/auth/login`,
      payload.toString(),
      { headers }
    ).pipe(
      tap(res => {
        console.log('[AuthService.login] Login successful, storing tokens');
        console.log('[AuthService.login] Access token:', res.access_token.substring(0, 50) + '...');
        localStorage.setItem('access_token', res.access_token);
        localStorage.setItem('refresh_token', res.refresh_token);
        console.log('[AuthService.login] Tokens stored in localStorage');
        console.log('[AuthService.login] Verifying storage - access_token exists:', !!localStorage.getItem('access_token'));
        this.restoreUser();
      })
    );
  }

  register(payload: any): Observable<UserProfile> {
    // Standard registration POST request (JSON payload)
    // Token interceptor will automatically attach auth header if logged in
    console.log('Registering with payload:', payload);
    console.log('Current token:', this.token);
    return this.http.post<UserProfile>(
      `${environment.apiUrl}/users/register`,
      payload
    );
  }

  refreshToken(): Observable<TokenResponse> {
    const rToken = this.refreshTokenValue || '';
    return this.http.post<TokenResponse>(
      `${environment.apiUrl}/auth/refresh?refresh_token=${encodeURIComponent(rToken)}`,
      {}
    ).pipe(
      tap(res => {
        localStorage.setItem('access_token', res.access_token);
        localStorage.setItem('refresh_token', res.refresh_token);
      })
    );
  }

  logout(): void {
    console.log('[AuthService.logout] Logging out - clearing localStorage');
    console.trace('Logout called from:');
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    this.userSubject.next(null);
  }

  isLoggedIn(): boolean {
    return !!this.token;
  }

  getRole(): string | null {
    const user = this.currentUserValue;
    return user ? user.role : null;
  }

  private restoreUser(): void {
    const token = this.token;
    if (!token) {
      console.log('No token found in localStorage');
      this.userSubject.next(null);
      return;
    }

    console.log('Token found, parsing JWT payload');
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      console.log('JWT payload parsed, role:', payload.role);
      // The payload structure from backend has sub and role
      this.userSubject.next({
        id: payload.sub,
        email: `user-${payload.sub?.substring(0, 8)}`, // Temporary email from token
        role: payload.role,
        is_active: true
      });
      // DON'T try to fetch profile on init - it might fail and cause issues
      // Instead, fetch it lazily when needed or on explicit refresh
    } catch (e) {
      console.error('Error parsing token:', e);
      this.logout();
    }
  }

  // Add method to explicitly fetch profile when needed
  public refreshProfile(): Observable<UserProfile> {
    return this.fetchProfile().pipe(
      tap(profile => {
        console.log('Profile refreshed:', profile.email);
        this.userSubject.next(profile);
      }),
      catchError(err => {
        console.error('Failed to refresh profile:', err);
        return throwError(() => err);
      })
    );
  }

  fetchProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${environment.apiUrl}/auth/me`);
  }
}
