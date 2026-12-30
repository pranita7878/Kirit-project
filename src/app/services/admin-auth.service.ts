import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from './api.service';
import { tap } from 'rxjs/operators';
@Injectable({ providedIn: 'root' })
export class AdminAuthService {
  private api = inject(ApiService); private router = inject(Router);
  login(email: string, password: string) { return this.api.post<any>('/admin/login', { email, password }).pipe(tap(response => { localStorage.setItem('edupro_admin_token', response.token); localStorage.setItem('edupro_admin', JSON.stringify(response.admin)); })); }
  logout(): void { localStorage.removeItem('edupro_admin_token'); localStorage.removeItem('edupro_admin'); this.router.navigate(['/admin-login']); }
  isLoggedIn(): boolean { return !!localStorage.getItem('edupro_admin_token'); }
  getAdmin(): any { try { return JSON.parse(localStorage.getItem('edupro_admin') || 'null'); } catch { return null; } }
}
