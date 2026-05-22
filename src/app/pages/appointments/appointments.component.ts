import { Component, OnInit, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { NgIf, NgFor, AsyncPipe, DatePipe } from '@angular/common';
import { AuthService, UserProfile } from '../../core/auth.service';
import { environment } from '../../../environments/environment';

export interface DoctorProfile {
  id: string;
  specialty: string;
  license_number: string;
}

export interface Appointment {
  id: string;
  doctor_id: string;
  patient_id: string;
  start_time: string;
  end_time: string;
  status: string;
  created_at: string;
}

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatProgressSpinnerModule,
    NgIf,
    NgFor,
    AsyncPipe,
    DatePipe
  ],
  template: `
    <div class="space-y-8" *ngIf="authService.currentUser$ | async as user">
      <!-- Title Header -->
      <div>
        <h1 class="text-2xl font-bold text-slate-800">Appointment Management</h1>
        <p class="text-slate-500">Book, reschedule, or cancel consultations.</p>
      </div>

      <!-- Booking Form (Patient/Admin view) -->
      <mat-card class="p-6 bg-white border border-slate-200" *ngIf="user.role === 'PATIENT' || user.role === 'ADMIN'">
        <h3 class="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <mat-icon class="text-blue-600">add_circle</mat-icon>
          Book a New Consultation
        </h3>

        <form [formGroup]="bookingForm" (ngSubmit)="onBook()" class="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
          <!-- Doctor selection -->
          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Select Doctor</mat-label>
            <mat-select formControlName="doctor_id">
              <mat-option *ngFor="let doc of doctorsList" [value]="doc.id">
                Dr. ({{ doc.specialty }}) - License: {{ doc.license_number }}
              </mat-option>
            </mat-select>
            <mat-error *ngIf="bookingForm.get('doctor_id')?.hasError('required')">Doctor is required</mat-error>
          </mat-form-field>

          <!-- Start date/time -->
          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Start Time</mat-label>
            <input matInput type="datetime-local" formControlName="start_time">
            <mat-error *ngIf="bookingForm.get('start_time')?.hasError('required')">Start time is required</mat-error>
          </mat-form-field>

          <!-- End date/time -->
          <mat-form-field appearance="outline" class="w-full">
            <mat-label>End Time</mat-label>
            <input matInput type="datetime-local" formControlName="end_time">
            <mat-error *ngIf="bookingForm.get('end_time')?.hasError('required')">End time is required</mat-error>
          </mat-form-field>

          <!-- Error Alert -->
          <div *ngIf="conflictError" class="md:col-span-3 bg-red-50 text-red-700 p-4 rounded-lg border border-red-200 text-sm flex items-center gap-2">
            <mat-icon>warning</mat-icon>
            <span>{{ conflictError }}</span>
          </div>

          <!-- Success Alert -->
          <div *ngIf="successMessage" class="md:col-span-3 bg-green-50 text-green-700 p-4 rounded-lg border border-green-200 text-sm flex items-center gap-2">
            <mat-icon>check_circle</mat-icon>
            <span>{{ successMessage }}</span>
          </div>

          <!-- Submit Button -->
          <div class="md:col-span-3 flex justify-end">
            <button mat-flat-button color="primary" type="submit" 
                    [disabled]="bookingForm.invalid || isSubmitting"
                    class="bg-blue-600 text-white rounded-lg px-6 h-12 flex items-center gap-2">
              <mat-spinner diameter="20" *ngIf="isSubmitting" color="accent"></mat-spinner>
              <span *ngIf="!isSubmitting">Schedule Appointment</span>
            </button>
          </div>
        </form>
      </mat-card>

      <!-- Appointments List (Table) -->
      <mat-card class="p-6 bg-white border border-slate-200">
        <h3 class="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
          <mat-icon class="text-blue-600">list</mat-icon>
          Consultation Schedules
        </h3>

        <div class="overflow-x-auto">
          <table mat-table [dataSource]="appointments" class="w-full">
            <!-- ID Column -->
            <ng-container matColumnDef="id">
              <th mat-header-cell *matHeaderCellDef class="font-bold text-slate-700">Appt ID</th>
              <td mat-cell *matCellDef="let element" class="text-xs text-slate-500 font-mono">{{ element.id }}</td>
            </ng-container>

            <!-- Timing Column -->
            <ng-container matColumnDef="timing">
              <th mat-header-cell *matHeaderCellDef class="font-bold text-slate-700">Schedule Time</th>
              <td mat-cell *matCellDef="let element">
                <span class="font-medium text-slate-800">{{ element.start_time | date:'medium' }}</span>
                <span class="text-slate-400"> to </span>
                <span class="text-slate-600">{{ element.end_time | date:'shortTime' }}</span>
              </td>
            </ng-container>

            <!-- Status Column -->
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef class="font-bold text-slate-700">Status</th>
              <td mat-cell *matCellDef="let element">
                <span [class]="'px-3 py-1 rounded-full text-xs font-semibold ' + getStatusClass(element.status)">
                  {{ element.status }}
                </span>
              </td>
            </ng-container>

            <!-- Action Column -->
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef class="font-bold text-slate-700 text-right">Actions</th>
              <td mat-cell *matCellDef="let element" class="text-right">
                <div class="flex justify-end gap-2">
                  <!-- Cancel (for patients/doctors/admins) -->
                  <button mat-stroked-button color="warn" 
                          *ngIf="element.status === 'SCHEDULED'" 
                          (click)="cancelAppointment(element.id)" 
                          class="rounded-lg border-red-200 text-red-600 hover:bg-red-50 text-xs">
                    Cancel
                  </button>

                  <!-- Complete (only doctors/admins) -->
                  <button mat-flat-button color="accent" 
                          *ngIf="element.status === 'SCHEDULED' && (user.role === 'DOCTOR' || user.role === 'ADMIN')" 
                          (click)="completeAppointment(element.id)" 
                          class="bg-green-600 text-white rounded-lg text-xs">
                    Complete
                  </button>
                </div>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="hover:bg-slate-50 transition-colors"></tr>
          </table>
          
          <div *ngIf="appointments.length === 0" class="text-slate-500 text-center py-8">
            No consultations registered in the system.
          </div>
        </div>
      </mat-card>
    </div>
  `
})
export class AppointmentsComponent implements OnInit {
  authService = inject(AuthService);
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);

  appointments: Appointment[] = [];
  doctorsList: DoctorProfile[] = [];
  displayedColumns: string[] = ['id', 'timing', 'status', 'actions'];

  bookingForm: FormGroup = this.fb.group({
    doctor_id: ['', [Validators.required]],
    start_time: ['', [Validators.required]],
    end_time: ['', [Validators.required]]
  });

  isSubmitting = false;
  conflictError = '';
  successMessage = '';

  ngOnInit(): void {
    this.loadAppointments();
    this.loadDoctors();
  }

  loadAppointments(): void {
    this.http.get<Appointment[]>(`${environment.apiUrl}/appointments/`).subscribe({
      next: (data) => this.appointments = data,
      error: () => {}
    });
  }

  loadDoctors(): void {
    const user = this.authService.currentUserValue;
    if (user?.role === 'PATIENT' || user?.role === 'ADMIN') {
      this.http.get<DoctorProfile[]>(`${environment.apiUrl}/doctors/`).subscribe({
        next: (data) => this.doctorsList = data,
        error: () => {}
      });
    }
  }

  onBook(): void {
    if (this.bookingForm.invalid) return;

    this.isSubmitting = true;
    this.conflictError = '';
    this.successMessage = '';

    const val = this.bookingForm.value;
    
    // Construct payload. Convert simple datetime-local to ISO Strings
    const payload = {
      doctor_id: val.doctor_id,
      start_time: new Date(val.start_time).toISOString(),
      end_time: new Date(val.end_time).toISOString()
    };

    this.http.post<Appointment>(`${environment.apiUrl}/appointments/`, payload).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.successMessage = 'Appointment successfully scheduled!';
        this.bookingForm.reset();
        this.loadAppointments();
      },
      error: (err) => {
        this.isSubmitting = false;
        this.conflictError = err.error?.detail || 'Overlap conflict detected! Please choose another slot.';
      }
    });
  }

  cancelAppointment(id: string): void {
    // Send PATCH request setting status to CANCELLED
    this.http.patch<Appointment>(`${environment.apiUrl}/appointments/${id}`, {
      status: 'CANCELLED'
    }).subscribe({
      next: () => this.loadAppointments()
    });
  }

  completeAppointment(id: string): void {
    // Send PATCH request setting status to COMPLETED
    this.http.patch<Appointment>(`${environment.apiUrl}/appointments/${id}`, {
      status: 'COMPLETED'
    }).subscribe({
      next: () => this.loadAppointments()
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'SCHEDULED':
        return 'bg-blue-100 text-blue-800';
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  }
}
