
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WishlistService } from '../../services/wishlist.service';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './wishlist.component.html',
  styleUrl: './wishlist.component.css'
})
export class WishlistComponent {

  wishlist = inject(WishlistService);

  get wishlistItems() {
    return this.wishlist.getItems();
  }

  // Remove course from wishlist
  removeCourse(id: number): void {
    this.wishlist.remove(id);
  }

}
