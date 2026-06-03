import { Routes } from '@angular/router';

import { CoursesManagerPageComponent } from './courses-manager/courses-manager-page.component';
import { CoursesPageComponent } from './courses/courses-page.component';
import { CoursesHttpPageComponent } from './courses-http/courses-http-page.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'courses' },
  { path: 'courses', component: CoursesPageComponent },
  { path: 'courses-manager', component: CoursesManagerPageComponent },
  { path: 'courses-http', component: CoursesHttpPageComponent },
];

