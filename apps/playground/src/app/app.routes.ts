import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/dashboard').then((m) => m.Dashboard), title: 'Dashboard' },
  { path: 'orders', loadComponent: () => import('./pages/orders').then((m) => m.Orders), title: 'Orders' },
  { path: 'form', loadComponent: () => import('./pages/form').then((m) => m.FormPage), title: 'New customer' },
  { path: 'components', loadComponent: () => import('./pages/components').then((m) => m.ComponentsPage), title: 'Components' },
  { path: '**', redirectTo: '' },
];
