import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { NgIf } from '@angular/common';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatIconModule,
    NgIf
  ],
  template: `
    <div class="auth-bg">
      <mat-card class="auth-card p-8">
        <div class="auth-header">
          <div class="auth-icon-container bg-primary-100 text-primary-600">
            <mat-icon class="scale-150">local_hospital</mat-icon>
          </div>
          <h2 class="auth-title">CareFlow</h2>
          <p class="auth-subtitle">Sign in to your account</p>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="flex flex-col gap-2">
          <!-- Email Field -->
          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Email Address</mat-label>
            <input matInput type="email" formControlName="email" placeholder="name@example.com">
            <mat-icon matPrefix class="mr-2 text-slate-400">email</mat-icon>
            <mat-error *ngIf="loginForm.get('email')?.hasError('required')">Email is required</mat-error>
            <mat-error *ngIf="loginForm.get('email')?.hasError('email')">Invalid email address</mat-error>
          </mat-form-field>

          <!-- Password Field -->
          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Password</mat-label>
            <input matInput type="password" formControlName="password" placeholder="Enter password">
            <mat-icon matPrefix class="mr-2 text-slate-400">lock</mat-icon>
            <mat-error *ngIf="loginForm.get('password')?.hasError('required')">Password is required</mat-error>
          </mat-form-field>

          <!-- Error Alert -->
          <div *ngIf="errorMessage" class="bg-red-50 text-red-600 p-3 rounded-lg border border-red-100 text-sm mb-2 animate-pulse">
            {{ errorMessage }}
          </div>

          <!-- Submit Button -->
          <button mat-flat-button type="submit"
                  [disabled]="loginForm.invalid || isLoading" 
                  class="primary-btn bg-primary-600 text-white hover:bg-primary-700">
            <mat-spinner diameter="20" *ngIf="isLoading" color="accent"></mat-spinner>
            <span *ngIf="!isLoading">Sign In</span>
          </button>
        </form>

        <div class="mt-8 text-center text-sm text-slate-600">
          New to CareFlow?
          <a routerLink="/register" class="text-primary-600 hover:text-primary-700 font-bold transition-colors">Create account</a>
        </div>
      </mat-card>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  isLoading = false;
  errorMessage = '';

  onSubmit(): void {
    if (this.loginForm.invalid) return;

    this.isLoading = true;
    this.errorMessage = '';
    const { email, password } = this.loginForm.value;

    this.authService.login(email, password).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.detail || 'Invalid email or password. Please try again.';
      }
    });
  }
}
