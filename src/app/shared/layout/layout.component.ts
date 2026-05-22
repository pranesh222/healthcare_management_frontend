import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet, RouterLinkActive } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { AuthService } from '../../core/auth.service';
import { AsyncPipe, NgIf } from '@angular/common';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    NgIf,
    AsyncPipe
  ],
  template: `
    <div class="flex flex-col h-screen overflow-hidden">
      <!-- Top Toolbar -->
      <mat-toolbar color="primary" class="flex justify-between items-center bg-gradient-to-r from-blue-700 to-indigo-800 text-white shadow-md z-10 px-4">
        <div class="flex items-center gap-2">
          <button mat-icon-button (click)="sidenav.toggle()">
            <mat-icon>menu</mat-icon>
          </button>
          <span class="text-xl font-semibold tracking-wide flex items-center gap-2">
            <mat-icon class="align-middle">local_hospital</mat-icon>
            CareFlow Health
          </span>
        </div>
        
        <div class="flex items-center gap-4" *ngIf="authService.currentUser$ | async as user">
          <div class="hidden sm:flex flex-col items-end text-sm leading-tight">
            <span class="font-medium">{{ user.email }}</span>
            <span class="text-xs text-blue-200 uppercase font-semibold tracking-wider">{{ user.role }}</span>
          </div>
          
          <button mat-icon-button (click)="logout()" title="Logout" class="text-blue-100 hover:text-white transition-colors">
            <mat-icon>exit_to_app</mat-icon>
          </button>
        </div>
      </mat-toolbar>

      <!-- Sidenav Container -->
      <mat-sidenav-container class="flex-1 bg-slate-50">
        <!-- Sidebar Navigation -->
        <mat-sidenav #sidenav mode="side" opened class="w-64 bg-white border-r border-slate-200">
          <mat-nav-list class="pt-4 px-2">
            <!-- Dashboard Link -->
            <a mat-list-item 
               routerLink="/dashboard" 
               routerLinkActive="bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600"
               class="rounded-lg mb-2 transition-all hover:bg-slate-50 flex items-center gap-3">
              <mat-icon matListItemIcon class="text-slate-500">dashboard</mat-icon>
              <span matListItemTitle>Dashboard</span>
            </a>

            <!-- Appointments Link -->
            <a mat-list-item 
               routerLink="/appointments" 
               routerLinkActive="bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600"
               class="rounded-lg mb-2 transition-all hover:bg-slate-50 flex items-center gap-3">
              <mat-icon matListItemIcon class="text-slate-500">event_note</mat-icon>
              <span matListItemTitle>Appointments</span>
            </a>
          </mat-nav-list>
        </mat-sidenav>

        <!-- Main Content Area -->
        <mat-sidenav-content class="p-6 md:p-8 overflow-y-auto">
          <div class="max-w-7xl mx-auto">
            <router-outlet></router-outlet>
          </div>
        </mat-sidenav-content>
      </mat-sidenav-container>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100vh;
    }
    mat-sidenav-container {
      height: 100%;
    }
    a.active {
      background-color: #eff6ff;
      color: #1d4ed8;
    }
  `]
})
export class LayoutComponent {
  authService = inject(AuthService);
  private router = inject(Router);

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
