import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Course, CourseService } from '../../services/course.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';

@Component({ selector: 'app-course-detail', standalone: true, imports: [CommonModule, RouterLink], templateUrl: './course-detail.component.html', styleUrl: './course-detail.component.css' })
export class CourseDetailComponent implements OnInit {
  private route = inject(ActivatedRoute); private coursesService = inject(CourseService);
  private router = inject(Router); private auth = inject(AuthService); private cart = inject(CartService);
  course: Course | null = null; loading = true; error = '';
  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.coursesService.getCourses().subscribe({ next: rows => { this.course = rows.find(c => c.id === id) || null; this.loading = false; if (!this.course) this.error = 'Course not found.'; }, error: () => { this.loading = false; this.error = 'Unable to load course details.'; } });
  }
  addToCart(): void { if (!this.course) return; if (!this.auth.isLoggedIn()) { this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } }); return; } this.cart.addToCart(this.course); this.router.navigate(['/cart']); }
}
