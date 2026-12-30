import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {
  cart = inject(CartService);
  auth = inject(AuthService);
  private router = inject(Router);

  menuOpen = false;
  profileMenuOpen = false;

  get isLoggedIn(): boolean {
    return this.auth.isLoggedIn();
  }

  get currentUser(): any {
    return this.auth.getUser();
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  toggleProfileMenu(): void {
    this.profileMenuOpen = !this.profileMenuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
    this.profileMenuOpen = false;
  }

  logout(): void {
    this.auth.logout();
    this.closeMenu();
    this.router.navigate(['/login']);
  }
}
