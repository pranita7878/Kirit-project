import { Component, OnInit, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
  
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { Course, CourseService } from '../../services/course.service';
import { WishlistService } from '../../services/wishlist.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  private courseService = inject(CourseService);
  private cartService = inject(CartService);
  private authService = inject(AuthService);
  private router = inject(Router);
  wishlist = inject(WishlistService);

  courses: Course[] = [];
  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadCourses();
  }

  loadCourses(): void {
    this.loading = true;
    this.errorMessage = '';

    this.courseService.getCourses().subscribe({
      next: (rows) => {
        this.courses = Array.isArray(rows) ? rows.slice(0, 6) : [];
        this.loading = false;
      },
      error: (error) => {
        console.error('HOME COURSE ERROR:', error);
        this.errorMessage =
          error.error?.message || 'Unable to connect to the course server.';
        this.loading = false;
      }
    });
  }

  isInWishlist(courseId: number): boolean {
    return this.wishlist.isInWishlist(courseId);
  }

  toggleWishlist(course: Course): void {
    if (this.wishlist.isInWishlist(course.id)) {
      this.wishlist.remove(course.id);
      return;
    }

    this.wishlist.addToWishlist(course);
  }

  addToCart(course: Course): void {
    if (!this.authService.isLoggedIn()) {
      alert('Please log in to add courses to your cart.');
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: this.router.url }
      });
      return;
    }

    this.cartService.addToCart(course);
    alert(`${course.title} added to your cart!`);
  }
}
