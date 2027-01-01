
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent {
  private auth = inject(AuthService);

  fullName = '';
  email = '';
  phone = '';

  loading = false;
  message = '';
  messageType: 'success' | 'error' = 'success';

  constructor() {
    const user = this.auth.getUser();

    this.fullName = user?.full_name || user?.name || '';
    this.email = user?.email || '';
    this.phone = user?.phone || '';
  }

  saveProfile(): void {
    this.message = '';

    const full_name = this.fullName.trim();
    const email = this.email.trim().toLowerCase();
    const phone = this.phone.trim();

    if (!full_name || !email) {
      this.messageType = 'error';
      this.message = 'Please enter your name and email address.';
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.messageType = 'error';
      this.message = 'Please enter a valid email address.';
      return;
    }

    this.loading = true;

    this.auth.updateProfile({
      full_name,
      email,
      phone
    }).subscribe({
      next: () => {
        this.loading = false;
        this.messageType = 'success';
        this.message = 'Your profile has been updated successfully.';
      },
      error: error => {
        this.loading = false;
        this.messageType = 'error';
        this.message =
          error?.error?.message ||
          error?.message ||
          'Unable to update your profile.';
      }
    });
  }
}
