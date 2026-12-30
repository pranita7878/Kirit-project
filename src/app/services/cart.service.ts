
import { Injectable, inject } from '@angular/core';
import { Course } from './course.service';
import { AuthService } from './auth.service';
import { Router } from '@angular/router';

export interface CartItem extends Course {
  quantity: number;
}

export interface Order {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  paymentMethod: string;
  items: CartItem[];
  total: number;
  date: string;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private auth = inject(AuthService);
  private router = inject(Router);
  private readonly cartKey = 'edupro_cart';
  private readonly orderKey = 'edupro_last_order';

  private items: CartItem[] = this.loadCart();

  private loadCart(): CartItem[] {
    try {
      const saved = localStorage.getItem(this.cartKey);
      return saved ? JSON.parse(saved) as CartItem[] : [];
    } catch {
      return [];
    }
  }

  private saveCart(): void {
    localStorage.setItem(this.cartKey, JSON.stringify(this.items));
  }

  getItems(): CartItem[] {
    return this.items.map(item => ({ ...item }));
  }

  getCount(): number {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  }

  getTotalPrice(): number {
    return this.items.reduce(
      (sum, item) => sum + item.price * item.quantity, 0
    );
  }

  addToCart(course: Course): boolean {
    // Central protection: no component can add items for a signed-out visitor.
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return false;
    }

    const existing = this.items.find(item => item.id === course.id);

    if (existing) {
      existing.quantity++;
    } else {
      this.items.push({ ...course, quantity: 1 });
    }

    this.saveCart();
    return true;
  }

  updateQuantity(id: number, quantity: number): void {
    const item = this.items.find(item => item.id === id);
    if (!item) return;

    if (quantity <= 0) {
      this.removeItem(id);
      return;
    }

    item.quantity = Math.min(10, Math.floor(quantity));
    this.saveCart();
  }

  removeItem(id: number): void {
    this.items = this.items.filter(item => item.id !== id);
    this.saveCart();
  }

  clearCart(): void {
    this.items = [];
    this.saveCart();
  }

  saveOrder(order: Order): void {
    // Keep a full order history as well as the latest order for the success page.
    const historyKey = 'edupro_order_history';
    let history: Order[] = [];
    try {
      history = JSON.parse(localStorage.getItem(historyKey) || '[]') as Order[];
      if (!Array.isArray(history)) history = [];
    } catch {
      history = [];
    }
    history.push(order);
    localStorage.setItem(historyKey, JSON.stringify(history));
    localStorage.setItem(this.orderKey, JSON.stringify(order));
  }

  getLastOrder(): Order | null {
    try {
      const saved = localStorage.getItem(this.orderKey);
      return saved ? JSON.parse(saved) as Order : null;
    } catch {
      return null;
    }
  }
}
