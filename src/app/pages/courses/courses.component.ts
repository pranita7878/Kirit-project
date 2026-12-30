
import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

import { Course, CourseService } from '../../services/course.service';
import { CartService } from '../../services/cart.service';
import { WishlistService } from '../../services/wishlist.service';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './courses.component.html',
  styleUrl: './courses.component.css'
})
export class CoursesComponent implements OnInit {

  // Inject services
  private courseService = inject(CourseService);
  private authService = inject(AuthService);
  private router = inject(Router);

  cart = inject(CartService);
  wishlist = inject(WishlistService);

  courses: Course[] = [];

  categories: string[] = ['All'];

  selectedCategory = 'All';
  searchTerm = '';
  message = '';
  messageLink = '/cart';
  messageLinkLabel = 'View cart →';
  loading = true;

  ngOnInit(): void {
    // Load category names saved in browser storage.
    this.courseService.getCategories().subscribe({
      next: rows => {
        this.categories = ['All', ...rows.map(category => category.category_name)];
      },
      error: error => console.error('Unable to load course categories:', error)
    });

    this.courseService.getCourses().subscribe({
      next: data => {
        this.courses = data;
        this.loading = false;
      },
      error: error => {
        console.error(error);
        this.loading = false;
        this.message = 'Unable to load locally saved courses.';
      }
    });
  }

  get filteredCourses(): Course[] {
    const term = this.searchTerm.trim().toLowerCase();

    return this.courses.filter(course => {
      const matchesCategory =
        this.selectedCategory === 'All' ||
        course.category === this.selectedCategory;

      const matchesSearch =
        !term ||
        course.title.toLowerCase().includes(term) ||
        course.description.toLowerCase().includes(term);

      return matchesCategory && matchesSearch;
    });
  }

  selectCategory(category: string): void {
    this.selectedCategory = category;
  }

  isInWishlist(courseId: number): boolean {
    return this.wishlist.isInWishlist(courseId);
  }

  toggleWishlist(course: Course): void {
    if (this.wishlist.isInWishlist(course.id)) {
      this.wishlist.remove(course.id);
      this.message = `${course.title} removed from your wishlist.`;
      this.messageLink = '/wishlist';
      this.messageLinkLabel = 'View wishlist →';
      return;
    }

    this.wishlist.addToWishlist(course);
    this.message = `${course.title} added to your wishlist!`;
    this.messageLink = '/wishlist';
    this.messageLinkLabel = 'View wishlist →';
  }

  add(course: Course): void {

    // Check whether the student is logged in
    if (!this.authService.isLoggedIn()) {
      this.message = 'Please log in to add courses to your cart.';

      this.router.navigate(['/login'], {
        queryParams: {
          returnUrl: this.router.url
        }
      });

      return;
    }

    // Add course to cart
    this.cart.addToCart(course);
    this.message = `${course.title} added to your cart!`;
    this.messageLink = '/cart';
    this.messageLinkLabel = 'View cart →';
  }
}
