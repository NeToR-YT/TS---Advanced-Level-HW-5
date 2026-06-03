import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { CoursesHttpApiService } from '../services/courses-http-api.service';
import type { Course } from '../models/course.model';

@Component({
  selector: 'app-courses-http-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './courses-http-page.component.html',
  styleUrl: './courses-http-page.component.css',
})
export class CoursesHttpPageComponent implements OnInit, OnDestroy {
  courses: Course[] = [];
  isLoading = false;
  errorMessage: string | null = null;

  // expose Math so the template can call Math.min()
  readonly Math = Math;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly coursesHttpApi: CoursesHttpApiService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadCourses();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCourses(): void {
    this.isLoading = true;
    this.errorMessage = null;
    this.courses = [];

    this.coursesHttpApi
      .getCourses()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: Course[]) => {
          this.courses = data;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err: Error) => {
          this.errorMessage =
            'Не вдалося завантажити курси. Переконайтесь, що json-server запущено на порті 3000.';
          this.isLoading = false;
          this.cdr.detectChanges();
          console.error('HTTP Error:', err);
        },
      });
  }

  getCategoryIcon(category: string): string {
    const icons: Record<string, string> = {
      Frontend: '🎨',
      Backend: '⚙️',
      Programming: '💻',
      DevOps: '🚀',
      Languages: '📖',
    };
    return icons[category] ?? '📚';
  }
}

