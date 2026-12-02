
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/home/home').then(m => m.Home)
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login').then(m => m.Login)
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register/register').then(m => m.Register)
  },
  {
    path: 'student/dashboard',
    loadComponent: () =>
      import('./student/dashboard/dashboard').then(m => m.Dashboard)
  },
  {
    path: 'recruiter/dashboard',
    loadComponent: () =>
      import('./recruiter/dashboard/dashboard').then(m => m.Dashboard)
  },
  {
    path: 'admin/dashboard',
    loadComponent: () =>
      import('./admin/dashboard/dashboard').then(m => m.Dashboard)
  },
  { path: '**', redirectTo: '' }
];
