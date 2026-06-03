import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { CoursesService } from './courses.service';
import type { Course } from '../models/course.model';

describe('CoursesService', () => {
  let service: CoursesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CoursesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return initial courses', async () => {
    const courses = await firstValueFrom(service.getCourses());
    expect(courses).toHaveLength(6);
    expect(courses[0].title).toBe('Angular Fundamentals');
  });

  it('should add a new course', async () => {
    const newCourse = {
      title: 'Test Course',
      category: 'Testing',
      duration: 10
    };

    service.addCourse(newCourse);
    
    const courses = await firstValueFrom(service.getCourses());
    expect(courses).toHaveLength(7);
    
    const addedCourse = courses.find(c => c.title === 'Test Course');
    expect(addedCourse).toBeDefined();
    expect(addedCourse?.id).toBe(7);
    expect(addedCourse?.category).toBe('Testing');
    expect(addedCourse?.duration).toBe(10);
  });

  it('should delete a course', async () => {
    const initialCourses = await firstValueFrom(service.getCourses());
    const initialCount = initialCourses.length;
    
    service.deleteCourse(1);
    
    const courses = await firstValueFrom(service.getCourses());
    expect(courses).toHaveLength(initialCount - 1);
    
    const deletedCourse = courses.find(c => c.id === 1);
    expect(deletedCourse).toBeUndefined();
  });

  it('should generate unique IDs for new courses', async () => {
    const course1 = { title: 'Course 1', category: 'Cat1', duration: 5 };
    const course2 = { title: 'Course 2', category: 'Cat2', duration: 10 };
    
    service.addCourse(course1);
    service.addCourse(course2);
    
    const courses = await firstValueFrom(service.getCourses());
    const newCourses = courses.filter(c => c.id >= 7);
    
    expect(newCourses).toHaveLength(2);
    expect(newCourses[0].id).not.toBe(newCourses[1].id);
  });
});
