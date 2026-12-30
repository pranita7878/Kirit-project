
import { Injectable } from '@angular/core';
import { Course } from './course.service';

@Injectable({
  providedIn: 'root'
})
export class WishlistService {

  private readonly storageKey = 'edupro_wishlist';

  private items: Course[] = this.loadWishlist();

  // Load wishlist from localStorage
  private loadWishlist(): Course[] {
    try {
      const saved = localStorage.getItem(this.storageKey);
      return saved ? JSON.parse(saved) as Course[] : [];
    } catch {
      return [];
    }
  }

  // Save wishlist
  private saveWishlist(): void {
    localStorage.setItem(
      this.storageKey,
      JSON.stringify(this.items)
    );
  }

  // Get all wishlist courses
  getItems(): Course[] {
    return [...this.items];
  }

  // Add course to wishlist
  addToWishlist(course: Course): void {
    const exists = this.items.some(
      item => item.id === course.id
    );

    if (!exists) {
      this.items.push(course);
      this.saveWishlist();
    }
  }

  // Remove course from wishlist
  remove(id: number): void {
    this.items = this.items.filter(
      item => item.id !== id
    );

    this.saveWishlist();
  }

  // Check whether course exists
  isInWishlist(id: number): boolean {
    return this.items.some(
      item => item.id === id
    );
  }

  // Get wishlist count
  getCount(): number {
    return this.items.length;
  }

  // Clear wishlist
  clearWishlist(): void {
    this.items = [];
    this.saveWishlist();
  }
}
