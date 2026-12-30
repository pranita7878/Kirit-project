import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { CartService } from '../../services/cart.service';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
export class CheckoutComponent {
  cart = inject(CartService);
  private api = inject(ApiService);
  private router = inject(Router);

  name = '';
  email = '';
  phone = '';
  address = '';
  paymentMethod = 'demo';

  errorMessage = '';
  submitting = false;

  get items() {
    return this.cart.getItems();
  }

  get total(): number {
    return this.cart.getTotalPrice();
  }

  placeOrder(): void {
    if (this.submitting) return;

    if (!this.items.length) {
      this.errorMessage = 'Your cart is empty.';
      return;
    }

    if (
      !this.name.trim() ||
      !this.email.trim() ||
      !this.phone.trim() ||
      !this.address.trim()
    ) {
      this.errorMessage = 'Please complete all required fields.';
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim())) {
      this.errorMessage = 'Please enter a valid email address.';
      return;
    }

    this.submitting = true;
    this.errorMessage = '';

    const orderData = {
      name: this.name.trim(),
      email: this.email.trim(),
      phone: this.phone.trim(),
      address: this.address.trim(),
      paymentMethod: this.paymentMethod,
      items: this.items.map(item => ({
        id: item.id,
        quantity: item.quantity
      }))
    };

    this.api.post<any>('/checkout', orderData).subscribe({
      next: response => {
        this.cart.saveOrder({
          id: response.orderNumber,
          name: this.name,
          email: this.email,
          phone: this.phone,
          address: this.address,
          paymentMethod: this.paymentMethod,
          items: this.items,
          total: response.total,
          date: new Date().toISOString()
        });

        this.cart.clearCart();
        this.submitting = false;
        this.router.navigate(['/success']);
      },
      error: error => {
        this.submitting = false;
        this.errorMessage =
          error.error?.message || 'Unable to place your order.';
      }
    });
  }
}