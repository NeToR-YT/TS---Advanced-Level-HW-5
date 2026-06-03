import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

import type { Course } from '../models/course.model';

const MOCK_COURSES: Course[] = [
  { id: 1, title: 'Angular Fundamentals', category: 'Frontend', duration: 40 },
  { id: 2, title: 'RxJS for Beginners', category: 'Frontend', duration: 24 },
  { id: 3, title: 'TypeScript Deep Dive', category: 'Languages', duration: 32 },
  { id: 4, title: 'Node.js APIs', category: 'Backend', duration: 36 },
  { id: 5, title: 'Web Accessibility', category: 'Frontend', duration: 16 },
  { id: 6, title: 'Docker Basics', category: 'DevOps', duration: 20 },
];

@Injectable({
  providedIn: 'root',
})
export class CoursesService {
  private readonly courses$ = new BehaviorSubject<Course[]>(MOCK_COURSES);
  private nextId = 7;

  getCourses(): Observable<Course[]> {
    return this.courses$.asObservable();
  }

  getCoursesAsObservable(): Observable<Course[]> {
    return this.getCourses();
  }

  addCourse(course: Omit<Course, 'id'>): void {
    const newCourse: Course = {
      ...course,
      id: this.nextId++,
    };
    const currentCourses = this.courses$.value;
    this.courses$.next([...currentCourses, newCourse]);
  }

  deleteCourse(id: number): void {
    const currentCourses = this.courses$.value;
    const updatedCourses = currentCourses.filter(course => course.id !== id);
    this.courses$.next(updatedCourses);
  }
}
