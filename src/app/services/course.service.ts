import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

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

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private api = inject(ApiService);

  getCategories(): Observable<{ category_id: number; category_name: string }[]> {
    return this.api.get<{ category_id: number; category_name: string }[]>('/categories');
  }

  getCourses(): Observable<Course[]> {
    return this.api.get<Course[]>('/courses');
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