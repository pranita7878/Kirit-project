
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css'
})
export class CartComponent {
  cart = inject(CartService);

  get items() {
    return this.cart.getItems();
  }

  get subtotal(): number {
    return this.cart.getTotalPrice();
  }

  get total(): number {
    return this.subtotal;
  }

  changeQuantity(id: number, quantity: number): void {
    this.cart.updateQuantity(id, quantity);
  }

  remove(id: number): void {
    this.cart.removeItem(id);
  }
}
