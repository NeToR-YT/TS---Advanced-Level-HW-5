import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { combineLatest, map, startWith, debounceTime, distinctUntilChanged } from 'rxjs';

import type { Course } from '../models/course.model';
import { CoursesService } from '../services/courses.service';

@Component({
  selector: 'app-courses-page',
  imports: [AsyncPipe, ReactiveFormsModule, FormsModule],
  templateUrl: './courses-page.component.html',
  styleUrl: './courses-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CoursesPageComponent {
  private readonly coursesService = inject(CoursesService);

  protected readonly searchControl = new FormControl('', {
    nonNullable: true,
  });

  protected readonly categoryControl = new FormControl('', {
    nonNullable: true,
  });

  private readonly categories = ['Frontend', 'Languages', 'Backend', 'DevOps'];

  protected readonly categories$ = this.coursesService.getCourses().pipe(
    map(courses => {
      const uniqueCategories = [...new Set(courses.map(c => c.category))];
      return uniqueCategories.sort();
    })
  );

  protected readonly courses$ = combineLatest([
    this.searchControl.valueChanges.pipe(
      startWith(this.searchControl.value),
      debounceTime(300),
      distinctUntilChanged(),
    ),
    this.categoryControl.valueChanges.pipe(
      startWith(this.categoryControl.value),
    ),
    this.coursesService.getCourses(),
  ]).pipe(
    map(([searchTerm, category, courses]) =>
      filterCourses(courses, searchTerm, category)
    ),
  );
}

function filterCourses(courses: Course[], searchTerm: string, category: string): Course[] {
  const term = searchTerm.trim().toLowerCase();

  return courses.filter(course => {
    const matchesTitle = term === '' || course.title.toLowerCase().includes(term);
    const matchesCategory = category === '' || course.category === category;
    return matchesTitle && matchesCategory;
  });
}
