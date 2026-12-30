import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { AdminAuthService } from '../../services/admin-auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.css'
})
export class AuthComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private auth = inject(AuthService);
  private adminAuth = inject(AdminAuthService);

  mode = 'login';

  name = '';
  email = '';
  password = '';
  phone = '';
  message = '';
  loading = false;

  constructor() {
    this.route.data.subscribe(data => {
      this.mode = data['mode'] || 'login';
      this.message = '';
      this.name = '';
      this.email = '';
      this.password = '';
      this.phone = '';
    });
  }

  get isSignup(): boolean {
    return this.mode === 'signup';
  }

  get isAdminLogin(): boolean {
    return this.mode === 'admin';
  }

  submit(): void {
    if (this.loading) return;

    this.message = '';
    this.loading = true;

    if (this.isAdminLogin) {
      this.adminAuth.login(this.email, this.password).subscribe({
        next: () => {
          this.loading = false;
          this.router.navigate(['/admin']);
        },
        error: error => {
          this.loading = false;
          this.message =
            error.error?.message || 'Invalid admin email or password.';
        }
      });
      return;
    }

    if (this.isSignup) {
      this.auth.signup({
        full_name: this.name,
        email: this.email,
        password: this.password,
        phone: this.phone
      }).subscribe({
        next: () => {
          this.loading = false;
          this.message = 'Signup successful. Please log in.';
          this.mode = 'login';
          this.password = '';
        },
        error: error => {
          this.loading = false;
          this.message = error.error?.message || 'Signup failed.';
        }
      });
      return;
    }

    this.auth.login({
      email: this.email,
      password: this.password
    }).subscribe({
      next: () => {
        this.loading = false;
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
          const safeReturnUrl = returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//')
            ? returnUrl
            : '/';
          this.router.navigateByUrl(safeReturnUrl);
      },
      error: error => {
        this.loading = false;
        this.message = error.error?.message || 'Invalid email or password.';
      }
    });
  }
}