import { Component, OnInit, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { NgIf, NgFor, AsyncPipe, NgSwitch, NgSwitchCase, DatePipe } from '@angular/common';
import { AuthService, UserProfile } from '../../core/auth.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    NgIf,
    NgFor,
    AsyncPipe,
    NgSwitch,
    NgSwitchCase,
    DatePipe,
    RouterLink
  ],
  template: `
    <div class="space-y-6" *ngIf="authService.currentUser$ | async as user; else loading">
      <!-- Welcome Header -->
      <div class="bg-white p-6 rounded-lg border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 class="text-2xl font-bold text-slate-800">Hello, {{ user.email }}!</h1>
          <p class="text-slate-500">Welcome to your CareFlow dashboard. Here is your health management overview.</p>
        </div>
        <div class="px-4 py-2 bg-blue-50 text-blue-800 rounded-full text-sm font-semibold uppercase tracking-wider">
          Role: {{ user.role }}
        </div>
      </div>

      <!-- Main Dashboard Grid -->
      <div [ngSwitch]="user.role">
        <!-- ADMIN DASHBOARD -->
        <div *ngSwitchCase="'ADMIN'" class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <mat-card class="p-6 bg-white border border-slate-200">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-semibold text-slate-500 uppercase">Total System Users</p>
                <h3 class="text-3xl font-bold text-slate-800 mt-2">{{ adminStats.totalUsers }}</h3>
              </div>
              <div class="p-3 bg-blue-100 text-blue-600 rounded-lg">
                <mat-icon class="scale-125">people</mat-icon>
              </div>
            </div>
          </mat-card>

          <mat-card class="p-6 bg-white border border-slate-200">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-semibold text-slate-500 uppercase">Active Doctors</p>
                <h3 class="text-3xl font-bold text-slate-800 mt-2">{{ adminStats.totalDoctors }}</h3>
              </div>
              <div class="p-3 bg-green-100 text-green-600 rounded-lg">
                <mat-icon class="scale-125">healing</mat-icon>
              </div>
            </div>
          </mat-card>

          <mat-card class="p-6 bg-white border border-slate-200">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-semibold text-slate-500 uppercase">Total Appointments</p>
                <h3 class="text-3xl font-bold text-slate-800 mt-2">{{ adminStats.totalAppointments }}</h3>
              </div>
              <div class="p-3 bg-indigo-100 text-indigo-600 rounded-lg">
                <mat-icon class="scale-125">calendar_today</mat-icon>
              </div>
            </div>
          </mat-card>
        </div>

        <!-- DOCTOR DASHBOARD -->
        <div *ngSwitchCase="'DOCTOR'" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <mat-card class="p-6 bg-white border border-slate-200">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-semibold text-slate-500 uppercase">My Specialty</p>
                  <h3 class="text-lg font-bold text-slate-800 mt-2">{{ user.doctor_profile?.specialty }}</h3>
                </div>
                <div class="p-3 bg-green-100 text-green-600 rounded-lg">
                  <mat-icon>star</mat-icon>
                </div>
              </div>
            </mat-card>

            <mat-card class="p-6 bg-white border border-slate-200">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-semibold text-slate-500 uppercase">License Number</p>
                  <h3 class="text-lg font-bold text-slate-800 mt-2">{{ user.doctor_profile?.license_number }}</h3>
                </div>
                <div class="p-3 bg-blue-100 text-blue-600 rounded-lg">
                  <mat-icon>assignment</mat-icon>
                </div>
              </div>
            </mat-card>

            <mat-card class="p-6 bg-white border border-slate-200">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-semibold text-slate-500 uppercase">My Scheduled Consultations</p>
                  <h3 class="text-3xl font-bold text-slate-800 mt-2">{{ doctorAppointments.length }}</h3>
                </div>
                <div class="p-3 bg-indigo-100 text-indigo-600 rounded-lg">
                  <mat-icon>schedule</mat-icon>
                </div>
              </div>
            </mat-card>
          </div>

          <!-- Doctor Appointments List -->
          <mat-card class="p-6 bg-white border border-slate-200">
            <h3 class="text-lg font-bold text-slate-800 mb-4">Upcoming Consultations</h3>
            <div *ngIf="doctorAppointments.length === 0" class="text-slate-500 text-center py-6">
              No appointments scheduled yet.
            </div>
            <div class="divide-y divide-slate-100" *ngIf="doctorAppointments.length > 0">
              <div *ngFor="let apt of doctorAppointments" class="py-4 flex justify-between items-center">
                <div>
                  <p class="font-semibold text-slate-800">Patient Consultation</p>
                  <p class="text-sm text-slate-500">
                    {{ apt.start_time | date:'medium' }} - {{ apt.end_time | date:'shortTime' }}
                  </p>
                </div>
                <span [class]="'px-3 py-1 rounded-full text-xs font-semibold ' + getStatusClass(apt.status)">
                  {{ apt.status }}
                </span>
              </div>
            </div>
          </mat-card>
        </div>

        <!-- PATIENT DASHBOARD -->
        <div *ngSwitchCase="'PATIENT'" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <mat-card class="p-6 bg-white border border-slate-200">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-semibold text-slate-500 uppercase">Date of Birth</p>
                  <h3 class="text-lg font-bold text-slate-800 mt-2">{{ user.patient_profile?.date_of_birth | date }}</h3>
                </div>
                <div class="p-3 bg-pink-100 text-pink-600 rounded-lg">
                  <mat-icon>cake</mat-icon>
                </div>
              </div>
            </mat-card>

            <mat-card class="p-6 bg-white border border-slate-200">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-semibold text-slate-500 uppercase">Phone Contact</p>
                  <h3 class="text-lg font-bold text-slate-800 mt-2">{{ user.patient_profile?.phone_number }}</h3>
                </div>
                <div class="p-3 bg-blue-100 text-blue-600 rounded-lg">
                  <mat-icon>phone</mat-icon>
                </div>
              </div>
            </mat-card>

            <mat-card class="p-6 bg-white border border-slate-200">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-semibold text-slate-500 uppercase">My Appointments</p>
                  <h3 class="text-3xl font-bold text-slate-800 mt-2">{{ patientAppointments.length }}</h3>
                </div>
                <div class="p-3 bg-indigo-100 text-indigo-600 rounded-lg">
                  <mat-icon>book</mat-icon>
                </div>
              </div>
            </mat-card>
          </div>

          <!-- Quick Action and list -->
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <mat-card class="p-6 bg-white border border-slate-200 lg:col-span-2">
              <div class="flex justify-between items-center mb-4">
                <h3 class="text-lg font-bold text-slate-800">My Medical Schedule</h3>
                <button mat-flat-button color="primary" routerLink="/appointments" class="bg-blue-600 text-white rounded-lg">
                  Book Appointment
                </button>
              </div>
              <div *ngIf="patientAppointments.length === 0" class="text-slate-500 text-center py-6">
                No appointments booked. Click the button to schedule one.
              </div>
              <div class="divide-y divide-slate-100" *ngIf="patientAppointments.length > 0">
                <div *ngFor="let apt of patientAppointments" class="py-4 flex justify-between items-center">
                  <div>
                    <p class="font-semibold text-slate-800">Doctor Consultation</p>
                    <p class="text-sm text-slate-500">
                      {{ apt.start_time | date:'medium' }} - {{ apt.end_time | date:'shortTime' }}
                    </p>
                  </div>
                  <span [class]="'px-3 py-1 rounded-full text-xs font-semibold ' + getStatusClass(apt.status)">
                    {{ apt.status }}
                  </span>
                </div>
              </div>
            </mat-card>

            <mat-card class="p-6 bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
              <h3 class="text-lg font-bold mb-2">Need immediate care?</h3>
              <p class="text-blue-100 text-sm mb-6 leading-relaxed">
                Connect with our on-call specialists within minutes. Access telemedicine channels instantly.
              </p>
              <button mat-flat-button class="bg-white text-blue-600 rounded-lg w-full h-11">
                Virtual Consult
              </button>
            </mat-card>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading Spinner -->
    <ng-template #loading>
      <div class="flex items-center justify-center min-h-[300px]">
        <mat-spinner diameter="40"></mat-spinner>
      </div>
    </ng-template>
  `
})
export class DashboardComponent implements OnInit {
  authService = inject(AuthService);
  private http = inject(HttpClient);

  // Admin stats
  adminStats = {
    totalUsers: 0,
    totalDoctors: 0,
    totalAppointments: 0
  };

  // Doctor stats
  doctorAppointments: any[] = [];

  // Patient stats
  patientAppointments: any[] = [];

  ngOnInit(): void {
    const user = this.authService.currentUserValue;
    if (!user) return;

    if (user.role === 'ADMIN') {
      this.loadAdminStats();
    } else if (user.role === 'DOCTOR') {
      this.loadDoctorAppointments();
    } else if (user.role === 'PATIENT') {
      this.loadPatientAppointments();
    }
  }

  private loadAdminStats(): void {
    // Fetch users count
    this.http.get<any[]>(`${environment.apiUrl}/users/`).subscribe({
      next: (users) => {
        this.adminStats.totalUsers = users.length;
        this.adminStats.totalDoctors = users.filter(u => u.role === 'DOCTOR').length;
      }
    });

    // Fetch appointments count
    this.http.get<any[]>(`${environment.apiUrl}/appointments/`).subscribe({
      next: (apts) => {
        this.adminStats.totalAppointments = apts.length;
      }
    });
  }

  private loadDoctorAppointments(): void {
    this.http.get<any[]>(`${environment.apiUrl}/appointments/`).subscribe({
      next: (apts) => {
        this.doctorAppointments = apts.filter(a => a.status === 'SCHEDULED');
      }
    });
  }

  private loadPatientAppointments(): void {
    this.http.get<any[]>(`${environment.apiUrl}/appointments/`).subscribe({
      next: (apts) => {
        this.patientAppointments = apts;
      }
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
