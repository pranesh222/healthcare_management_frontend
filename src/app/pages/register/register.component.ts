import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { NgIf } from '@angular/common';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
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
            <mat-icon class="scale-150">person_add</mat-icon>
          </div>
          <h2 class="auth-title">Create Account</h2>
          <p class="auth-subtitle">Join CareFlow medical platform</p>
        </div>

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="flex flex-col gap-1">
          <div class="form-grid">
            <!-- Email -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email Address</mat-label>
              <input matInput type="email" formControlName="email" placeholder="name@example.com">
              <mat-icon matPrefix class="mr-2 text-slate-400">email</mat-icon>
              <mat-error *ngIf="registerForm.get('email')?.hasError('required')">Email is required</mat-error>
              <mat-error *ngIf="registerForm.get('email')?.hasError('email')">Invalid email address</mat-error>
            </mat-form-field>

            <!-- Password -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Password</mat-label>
              <input matInput type="password" formControlName="password" placeholder="Min 6 characters">
              <mat-icon matPrefix class="mr-2 text-slate-400">lock</mat-icon>
              <mat-error *ngIf="registerForm.get('password')?.hasError('required')">Password is required</mat-error>
              <mat-error *ngIf="registerForm.get('password')?.hasError('minlength')">Too short (min 6)</mat-error>
            </mat-form-field>

            <!-- Role selection -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Account Role</mat-label>
              <mat-select formControlName="role">
                <mat-option value="PATIENT">Patient</mat-option>
                <mat-option value="DOCTOR">Doctor</mat-option>
                <mat-option value="ADMIN">Administrator</mat-option>
              </mat-select>
              <mat-icon matPrefix class="mr-2 text-slate-400">badge</mat-icon>
            </mat-form-field>
          </div>

          <!-- Admin notice -->
          <div *ngIf="registerForm.get('role')?.value !== 'PATIENT'" class="bg-amber-50 text-amber-800 p-3 rounded-lg border border-amber-100 text-[10px] mb-4 leading-tight">
            <strong>Note:</strong> Non-patient accounts require Administrator authorization to be created.
          </div>

          <!-- Conditional Patient Profile Fields -->
          <div *ngIf="registerForm.get('role')?.value === 'PATIENT'" formGroupName="patient_profile" class="form-grid">
            <mat-form-field appearance="outline">
              <mat-label>Birth Date</mat-label>
              <input matInput type="date" formControlName="date_of_birth">
              <mat-error *ngIf="registerForm.get('patient_profile.date_of_birth')?.hasError('required')">Required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Phone</mat-label>
              <input matInput type="text" formControlName="phone_number" placeholder="Phone">
              <mat-error *ngIf="registerForm.get('patient_profile.phone_number')?.hasError('required')">Required</mat-error>
            </mat-form-field>
          </div>

          <!-- Conditional Doctor Profile Fields -->
          <div *ngIf="registerForm.get('role')?.value === 'DOCTOR'" formGroupName="doctor_profile" class="form-grid">
            <mat-form-field appearance="outline">
              <mat-label>Specialty</mat-label>
              <input matInput type="text" formControlName="specialty" placeholder="e.g. Cardiology">
              <mat-error *ngIf="registerForm.get('doctor_profile.specialty')?.hasError('required')">Required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>License</mat-label>
              <input matInput type="text" formControlName="license_number" placeholder="License #">
              <mat-error *ngIf="registerForm.get('doctor_profile.license_number')?.hasError('required')">Required</mat-error>
            </mat-form-field>
          </div>

          <!-- Error Alert -->
          <div *ngIf="errorMessage" class="bg-red-50 text-red-600 p-3 rounded-lg border border-red-100 text-sm mb-4">
            {{ errorMessage }}
          </div>

          <!-- Success Alert -->
          <div *ngIf="successMessage" class="bg-primary-50 text-primary-700 p-4 rounded-lg border border-primary-100 text-sm flex flex-col gap-3 mb-4">
            <div class="flex items-center gap-2 font-medium">
              <mat-icon class="text-primary-600">check_circle</mat-icon>
              <span>{{ successMessage }}</span>
            </div>
            <div class="flex gap-2">
              <button mat-flat-button routerLink="/login" class="flex-1 bg-primary-600 text-white text-xs">Sign In Now</button>
              <button mat-stroked-button (click)="registerAnother()" class="flex-1 text-xs">Add Another</button>
            </div>
          </div>

          <!-- Submit Button -->
          <button mat-flat-button type="submit"
                  [disabled]="registerForm.invalid || isLoading" 
                  class="primary-btn bg-primary-600 text-white hover:bg-primary-700">
            <mat-spinner diameter="20" *ngIf="isLoading" color="accent"></mat-spinner>
            <span *ngIf="!isLoading">Create Account</span>
          </button>
        </form>

        <div class="mt-8 text-center text-sm text-slate-600">
          Already have an account? 
          <a routerLink="/login" class="text-primary-600 hover:text-primary-700 font-bold transition-colors">Sign in here</a>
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
export class RegisterComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  isLoggedIn = false;

  registerForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['PATIENT', [Validators.required]],
    patient_profile: this.fb.group({
      date_of_birth: ['', []],
      phone_number: ['', []]
    }),
    doctor_profile: this.fb.group({
      specialty: ['', []],
      license_number: ['', []]
    })
  });

  isLoading = false;
  errorMessage = '';
  successMessage = '';

  ngOnInit(): void {
    // Check if logged in
    this.isLoggedIn = this.authService.isLoggedIn();
    console.log('Register page: isLoggedIn =', this.isLoggedIn, 'token =', this.authService.token);
    
    // Setup initial validators
    this.updateValidators('PATIENT');

    // Watch role changes to update validators
    this.registerForm.get('role')?.valueChanges.subscribe(role => {
      this.updateValidators(role || 'PATIENT');
    });
  }

  private updateValidators(role: string): void {
    const patDob = this.registerForm.get('patient_profile.date_of_birth');
    const patPhone = this.registerForm.get('patient_profile.phone_number');
    const docSpecialty = this.registerForm.get('doctor_profile.specialty');
    const docLicense = this.registerForm.get('doctor_profile.license_number');

    if (role === 'PATIENT') {
      patDob?.setValidators([Validators.required]);
      patPhone?.setValidators([Validators.required]);
      docSpecialty?.clearValidators();
      docLicense?.clearValidators();
    } else if (role === 'DOCTOR') {
      docSpecialty?.setValidators([Validators.required]);
      docLicense?.setValidators([Validators.required]);
      patDob?.clearValidators();
      patPhone?.clearValidators();
    } else {
      // ADMIN
      patDob?.clearValidators();
      patPhone?.clearValidators();
      docSpecialty?.clearValidators();
      docLicense?.clearValidators();
    }

    patDob?.updateValueAndValidity();
    patPhone?.updateValueAndValidity();
    docSpecialty?.updateValueAndValidity();
    docLicense?.updateValueAndValidity();
  }

  onSubmit(): void {
    if (this.registerForm.invalid) return;

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const formValues = this.registerForm.value;
    
    // Construct request body matching Backend expectation
    const requestPayload: any = {
      email: formValues.email,
      password: formValues.password,
      role: formValues.role,
      is_active: true
    };

    if (formValues.role === 'PATIENT') {
      requestPayload.patient_profile = {
        date_of_birth: formValues.patient_profile?.date_of_birth,
        phone_number: formValues.patient_profile?.phone_number
      };
    } else if (formValues.role === 'DOCTOR') {
      requestPayload.doctor_profile = {
        specialty: formValues.doctor_profile?.specialty,
        license_number: formValues.doctor_profile?.license_number
      };
    }

    this.authService.register(requestPayload).subscribe({
      next: (user) => {
        this.isLoading = false;
        console.log('Registration successful:', user);
        this.successMessage = 'Registration successful! You can now login with your credentials.';
        // Clear form after success
        this.registerForm.reset();
        this.registerForm.get('role')?.setValue('PATIENT');
        // Don't redirect automatically - let user decide
        // User can manually click the "Sign in here" link or stay to register another account
      },
      error: (err) => {
        this.isLoading = false;
        // Log full error for debugging
        console.error('Registration error:', err);
        // Show detailed error message
        let errorMsg = 'Registration failed. Check your input data.';
        if (err.error?.detail) {
          errorMsg = err.error.detail;
        } else if (err.error) {
          errorMsg = typeof err.error === 'string' ? err.error : JSON.stringify(err.error);
        } else if (err.message) {
          errorMsg = err.message;
        }
        this.errorMessage = errorMsg;
      }
    });
  }

  registerAnother(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }
}
