import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/items/pages/items-page.component').then((m) => m.ItemsPageComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
