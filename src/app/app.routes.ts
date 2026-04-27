import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'users',
  },
  {
    path: 'users',
    loadComponent: () =>
      import('./features/users/pages/users/users.component').then(
        (module) => module.UsersComponent,
      ),
  },
  {
    path: '**',
    redirectTo: 'users',
  },
];
