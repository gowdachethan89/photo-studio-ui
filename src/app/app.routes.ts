import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'auth',
    pathMatch: 'full',
  },
  {
    path: 'auth',
    loadChildren: () =>
      import('./modules/auth/auth.routes').then(m => m.AUTH_ROUTES),
  },
  {
    path: 'admin',
    loadChildren: () =>
      import('./modules/admin/admin.routes').then(m => m.ADMIN_ROUTES),
  },
  {
    path: 'gallery',
    loadChildren: () =>
      import('./modules/customer/customer.routes').then(m => m.CUSTOMER_ROUTES),
  },
  {
    path: '**',
    redirectTo: 'auth',
  },
];