import { Routes } from '@angular/router';

import { CoursesPageComponent } from './courses/courses-page.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'courses' },
  { path: 'courses', component: CoursesPageComponent },
];
