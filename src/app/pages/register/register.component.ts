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
    <div class="flex items-center justify-center min-h-screen bg-slate-50 px-4 py-8">
      <mat-card class="w-full max-w-lg p-6 sm:p-8">
        <div class="flex flex-col items-center mb-6">
          <div class="p-3 bg-green-100 rounded-full text-green-600 mb-2">
            <mat-icon class="scale-125">person_add</mat-icon>
          </div>
          <h2 class="text-2xl font-bold text-slate-800">Create Account</h2>
          <p class="text-sm text-slate-500">Register a new profile to get started</p>
        </div>

        <!-- Auth Status Debug -->
        <div class="bg-blue-50 p-3 rounded-lg border border-blue-200 text-sm mb-4">
          <p><strong>Status:</strong> {{ isLoggedIn ? '✅ Logged in as Admin' : '❌ Not logged in (Patient registration only)' }}</p>
        </div>

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="flex flex-col gap-4">
          <!-- Email -->
          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Email Address</mat-label>
            <input matInput type="email" formControlName="email" placeholder="name@example.com">
            <mat-error *ngIf="registerForm.get('email')?.hasError('required')">Email is required</mat-error>
            <mat-error *ngIf="registerForm.get('email')?.hasError('email')">Invalid email address</mat-error>
          </mat-form-field>

          <!-- Password -->
          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Password</mat-label>
            <input matInput type="password" formControlName="password" placeholder="At least 6 characters">
            <mat-error *ngIf="registerForm.get('password')?.hasError('required')">Password is required</mat-error>
            <mat-error *ngIf="registerForm.get('password')?.hasError('minlength')">Password must be at least 6 characters long</mat-error>
          </mat-form-field>

          <!-- Role selection -->
          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Account Role</mat-label>
            <mat-select formControlName="role">
              <mat-option value="PATIENT">Patient</mat-option>
              <mat-option value="DOCTOR">Doctor</mat-option>
              <mat-option value="ADMIN">Administrator</mat-option>
            </mat-select>
          </mat-form-field>

          <!-- Admin notice -->
          <div *ngIf="registerForm.get('role')?.value !== 'PATIENT'" class="bg-amber-50 text-amber-800 p-3 rounded-lg border border-amber-200 text-xs mb-2">
            <strong>Security Notice:</strong> Non-patient accounts require authorization. You must be logged in as an Administrator to create a Doctor or Admin user.
          </div>

          <!-- Conditional Patient Profile Fields -->
          <div *ngIf="registerForm.get('role')?.value === 'PATIENT'" formGroupName="patient_profile" class="flex flex-col gap-4">
            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Date of Birth</mat-label>
              <input matInput type="date" formControlName="date_of_birth">
              <mat-error *ngIf="registerForm.get('patient_profile.date_of_birth')?.hasError('required')">Date of birth is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Phone Number</mat-label>
              <input matInput type="text" formControlName="phone_number" placeholder="+1 (555) 123-4567">
              <mat-error *ngIf="registerForm.get('patient_profile.phone_number')?.hasError('required')">Phone number is required</mat-error>
            </mat-form-field>
          </div>

          <!-- Conditional Doctor Profile Fields -->
          <div *ngIf="registerForm.get('role')?.value === 'DOCTOR'" formGroupName="doctor_profile" class="flex flex-col gap-4">
            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Specialty</mat-label>
              <input matInput type="text" formControlName="specialty" placeholder="e.g. Cardiology, Pediatrics">
              <mat-error *ngIf="registerForm.get('doctor_profile.specialty')?.hasError('required')">Specialty is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full">
              <mat-label>License Number</mat-label>
              <input matInput type="text" formControlName="license_number" placeholder="e.g. LIC-12345">
              <mat-error *ngIf="registerForm.get('doctor_profile.license_number')?.hasError('required')">License number is required</mat-error>
            </mat-form-field>
          </div>

          <!-- Error Alert -->
          <div *ngIf="errorMessage" class="bg-red-50 text-red-600 p-3 rounded-lg border border-red-200 text-sm">
            {{ errorMessage }}
          </div>

          <!-- Success Alert -->
          <div *ngIf="successMessage" class="bg-green-50 text-green-700 p-3 rounded-lg border border-green-200 text-sm flex flex-col gap-2">
            <div>{{ successMessage }}</div>
            <div class="flex gap-2">
              <button mat-stroked-button routerLink="/login" class="flex-1 text-sm">Go to Login</button>
              <button mat-stroked-button (click)="registerAnother()" class="flex-1 text-sm">Register Another</button>
            </div>
          </div>

          <!-- Submit Button -->
          <button mat-flat-button color="primary" type="submit" 
                  [disabled]="registerForm.invalid || isLoading" 
                  class="w-full h-12 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
            <mat-spinner diameter="20" *ngIf="isLoading" color="accent"></mat-spinner>
            <span *ngIf="!isLoading">Register Account</span>
          </button>
        </form>

        <div class="mt-6 text-center text-sm text-slate-600">
          Already have an account? 
          <a routerLink="/login" class="text-blue-600 hover:underline font-medium">Sign in here</a>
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
