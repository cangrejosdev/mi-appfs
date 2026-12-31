import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'tasks',
    pathMatch: 'full',
  },
  {
    path: 'tasks',
    loadComponent: () =>
      import('./features/tasks/pages/tasks-page.component').then((m) => m.TasksPageComponent),
  },
  {
    path: 'items',
    loadComponent: () =>
      import('./features/items/pages/items-page.component').then((m) => m.ItemsPageComponent),
  },
  {
    path: '**',
    redirectTo: 'tasks',
  },
];
