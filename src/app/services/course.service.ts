import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Observable, catchError, map, of } from 'rxjs';

export interface Course {
  id: number;
  title: string;
  category: string;
  category_id?: number;
  description: string;
  price: number;
  originalPrice?: number;
  rating?: number;
  students?: string;
  duration: string;
  level: string;
  image: string;
  icon?: string;
}


// Starter catalogue items keep the public pages useful until the admin adds
// the corresponding records to the database. Real API records always take priority.
export const SAMPLE_COURSES: Course[] = [
  { id: 90001, title: 'Complete Web Development Bootcamp', category: 'Web Development', category_id: 1, description: 'Learn HTML, CSS, JavaScript and responsive web development by building practical projects from scratch.', price: 499, originalPrice: 1999, duration: '12 Weeks', level: 'Beginner', image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900' },
  { id: 90002, title: 'Python Programming for Beginners', category: 'Programming', category_id: 2, description: 'Build a strong Python foundation with variables, conditions, loops, functions and hands-on exercises.', price: 399, originalPrice: 1499, duration: '8 Weeks', level: 'Beginner', image: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=900' },
  { id: 90003, title: 'Data Science and Machine Learning', category: 'Data Science', category_id: 3, description: 'Explore data analysis, visualisation and machine learning workflows with practical examples.', price: 799, originalPrice: 2499, duration: '16 Weeks', level: 'Intermediate', image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900' },
  { id: 90004, title: 'React JS Complete Course', category: 'Web Development', category_id: 1, description: 'Create modern interactive web applications using components, hooks, routing and API integration.', price: 599, originalPrice: 1999, duration: '10 Weeks', level: 'Intermediate', image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=900' },
  { id: 90005, title: 'UI/UX Design Fundamentals', category: 'Design', category_id: 4, description: 'Understand user experience, wireframing, visual hierarchy and interface design fundamentals.', price: 449, originalPrice: 1599, duration: '6 Weeks', level: 'Beginner', image: 'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?w=900' }
];

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private api = inject(ApiService);

  getCategories(): Observable<{ category_id: number; category_name: string }[]> {
    return this.api.get<{ category_id: number; category_name: string }[]>('/categories');
  }

  private readonly sampleStorageKey = 'edupro_sample_courses';

  // Demo courses are stored in localStorage so an admin can edit/delete them
  // even when they have not been inserted into the backend database.
  getSampleCourses(): Course[] {
    try {
      const saved = localStorage.getItem(this.sampleStorageKey);
      return saved === null ? [...SAMPLE_COURSES] : JSON.parse(saved) as Course[];
    } catch {
      return [...SAMPLE_COURSES];
    }
  }

  updateSampleCourse(id: number, updates: Partial<Course>): void {
    const courses = this.getSampleCourses().map(course =>
      course.id === id ? { ...course, ...updates, id } : course
    );
    localStorage.setItem(this.sampleStorageKey, JSON.stringify(courses));
  }

  deleteSampleCourse(id: number): void {
    const courses = this.getSampleCourses().filter(course => course.id !== id);
    localStorage.setItem(this.sampleStorageKey, JSON.stringify(courses));
  }

  getCourses(): Observable<Course[]> {
    return this.api.get<Course[]>('/courses').pipe(map(rows => {
      const realCourses = Array.isArray(rows) ? rows : [];
      const realIds = new Set(realCourses.map(course => Number(course.id)));
      const samples = this.getSampleCourses().filter(course => !realIds.has(course.id));
      return [...realCourses, ...samples];
    }), catchError(() => of(this.getSampleCourses())));
  }

  addCourse(course: any): Observable<any> {
    return this.api.post('/courses', course);
  }

  updateCourse(id: number, course: any): Observable<any> {
    return this.api.put(`/courses/${id}`, course);
  }

  deleteCourse(id: number): Observable<any> {
    return this.api.delete(`/courses/${id}`);
  }
}