
import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private api = inject(ApiService);

  signup(data: {
    full_name: string;
    email: string;
    password: string;
    phone?: string;
  }) {
    return this.api.post('/auth/signup', data);
  }

  login(data: {
    email: string;
    password: string;
  }) {
    return this.api.post<any>('/auth/login', data).pipe(
      tap(response => {
        localStorage.setItem(
          'edupro_user_token',
          response.token
        );

        localStorage.setItem(
          'edupro_logged_in_user',
          JSON.stringify(response.user)
        );
      })
    );
  }

  updateProfile(data: {
    full_name: string;
    email: string;
    phone: string;
  }) {

    const user = this.getUser();

    if (!user?.user_id) {
      throw new Error('User not found. Please login again.');
    }

    return this.api.put<any>(
      `/auth/profile/${user.user_id}`,
      data
    ).pipe(
      tap(response => {

        if (response?.user) {
          localStorage.setItem(
            'edupro_logged_in_user',
            JSON.stringify(response.user)
          );
        }

      })
    );
  }

  logout(): void {
    localStorage.removeItem('edupro_user_token');
    localStorage.removeItem('edupro_logged_in_user');
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('edupro_user_token');
  }

  getUser(): any {
    try {
      return JSON.parse(
        localStorage.getItem('edupro_logged_in_user') || 'null'
      );
    } catch {
      return null;
    }
  }
}
