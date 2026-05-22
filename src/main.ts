import 'zone.js';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { routes } from './app/app.routes';
import { tokenInterceptor } from './app/core/token.interceptor';

// Intercept localStorage changes to debug
const originalSetItem = localStorage.setItem;
const originalRemoveItem = localStorage.removeItem;

localStorage.setItem = function(key: string, value: string) {
  console.log(`[localStorage.setItem] ${key} =`, value ? value.substring(0, 50) + '...' : 'null');
  console.trace('setItem called from:');
  return originalSetItem.call(this, key, value);
};

localStorage.removeItem = function(key: string) {
  console.log(`[localStorage.removeItem] Removing key: ${key}`);
  console.trace('removeItem called from:');
  return originalRemoveItem.call(this, key);
};

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `<router-outlet></router-outlet>`
})
export class AppComponent {}

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([tokenInterceptor])),
    provideAnimationsAsync()
  ]
}).catch((err) => console.error(err));
