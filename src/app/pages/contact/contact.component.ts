import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css'
})
export class ContactComponent {
  private api = inject(ApiService);

  name = '';
  email = '';
  topic = 'Course question';
  message = '';
  submitted = false;
  loading = false;
  errorMessage = '';

  submitForm(): void {
    if (this.loading) return;

    this.loading = true;
    this.errorMessage = '';

    this.api.post('/contact', {
      name: this.name,
      email: this.email,
      topic: this.topic,
      message: this.message
    }).subscribe({
      next: () => {
        this.submitted = true;
        this.loading = false;
        this.name = '';
        this.email = '';
        this.topic = 'Course question';
        this.message = '';
      },
      error: error => {
        this.loading = false;
        this.errorMessage =
          error.error?.message || 'Unable to submit your message.';
      }
    });
  }
}