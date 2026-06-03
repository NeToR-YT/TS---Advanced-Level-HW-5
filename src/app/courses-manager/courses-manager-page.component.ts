import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import {
  FormBuilder,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import { ConfirmModalComponent } from '../shared/confirm-modal/confirm-modal.component';
import type { Course } from '../models/course.model';
import { CoursesService } from '../services/courses.service';

@Component({
  selector: 'app-courses-manager-page',
  imports: [AsyncPipe, FormsModule, ReactiveFormsModule, ConfirmModalComponent],
  templateUrl: './courses-manager-page.component.html',
  styleUrl: './courses-manager-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CoursesManagerPageComponent {
  private readonly coursesService = inject(CoursesService);
  private readonly fb = inject(FormBuilder);

  protected readonly courses$ = this.coursesService.getCoursesAsObservable();

  protected readonly courseForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    category: ['', [Validators.required]],
    duration: [1, [Validators.required, Validators.min(1), Validators.max(200)]],
  });

  protected isDeleteModalOpen = false;
  protected courseToDelete: number | null = null;

  protected onSubmit(): void {
    if (this.courseForm.valid) {
      this.coursesService.addCourse(this.courseForm.getRawValue());
      this.courseForm.reset();
      this.courseForm.patchValue({ duration: 1 });
    }
  }

  protected onDeleteCourse(id: number): void {
    this.courseToDelete = id;
    this.isDeleteModalOpen = true;
  }

  protected onConfirmDelete(): void {
    if (this.courseToDelete !== null) {
      this.coursesService.deleteCourse(this.courseToDelete);
      this.courseToDelete = null;
    }
    this.isDeleteModalOpen = false;
  }

  protected onCancelDelete(): void {
    this.courseToDelete = null;
    this.isDeleteModalOpen = false;
  }

  protected get titleControl() {
    return this.courseForm.get('title');
  }

  protected get categoryControl() {
    return this.courseForm.get('category');
  }

  protected get durationControl() {
    return this.courseForm.get('duration');
  }
}
