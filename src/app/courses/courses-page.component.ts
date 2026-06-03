import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  debounceTime,
  distinctUntilChanged,
  map,
  startWith,
  switchMap,
} from 'rxjs/operators';

import type { Course } from '../models/course.model';
import { CoursesService } from '../services/courses.service';

@Component({
  selector: 'app-courses-page',
  imports: [AsyncPipe, ReactiveFormsModule],
  templateUrl: './courses-page.component.html',
  styleUrl: './courses-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CoursesPageComponent {
  private readonly coursesService = inject(CoursesService);

  protected readonly searchControl = new FormControl('', {
    nonNullable: true,
  });

  protected readonly courses$ = this.searchControl.valueChanges.pipe(
    startWith(this.searchControl.value),
    debounceTime(300),
    distinctUntilChanged(),
    switchMap((term) =>
      this.coursesService.getCourses().pipe(
        map((courses) => filterCoursesByTitle(courses, term)),
      ),
    ),
  );
}

function filterCoursesByTitle(courses: Course[], term: string): Course[] {
  const q = term.trim().toLowerCase();
  if (q === '') {
    return courses;
  }
  return courses.filter((c) => c.title.toLowerCase().includes(q));
}
